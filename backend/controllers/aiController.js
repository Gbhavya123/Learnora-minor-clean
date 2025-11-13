import Resource from '../models/Resource.js';
import Group from '../models/Group.js';
import { enrichRecommendationsWithGemini } from '../services/gemini.js';

// Simple in-memory cache for Gemini enrichments. For production, replace with Redis.
const aiCache = new Map();
const AI_CACHE_TTL = 1000 * 60 * 60 * 6; // 6 hours
const aiInFlight = new Set();

// AI-powered resource recommendations for groups
export const getAIRecommendedResources = async (req, res) => {
    try {
        const { groupId } = req.params;

        // Get group details
        const group = await Group.findById(groupId);
        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // Extract keywords from group context
        const groupContext = {
            name: group.name,
            description: group.description,
            domain: group.domain,
            level: group.level,
        };

        // Build semantic search query based on group context
        const searchTerms = [
            group.name,
            group.description,
            group.domain,
            group.level,
        ].filter(Boolean).join(' ');

        // Extract key terms for matching
        const keywords = extractKeywords(searchTerms);

        // Build comprehensive query
        const query = {
            $or: [
                // Exact domain match (highest priority)
                { domain: { $regex: group.domain, $options: 'i' } },
                // Title matches
                { title: { $regex: new RegExp(keywords.join('|'), 'i') } },
                // Description matches
                { description: { $regex: new RegExp(keywords.join('|'), 'i') } },
                // Tag matches
                { tags: { $in: keywords.map(k => new RegExp(k, 'i')) } },
            ],
        };

        // Get all matching resources
        const allResources = await Resource.find(query)
            .populate('createdBy', 'name email picture')
            .populate('likes', 'name email')
            .sort({ likeCount: -1, views: -1, createdAt: -1 });

        // Score and rank resources based on relevance
        const scoredResources = allResources.map(resource => {
            let score = 0;

            // Domain match (high weight)
            if (resource.domain.toLowerCase() === group.domain.toLowerCase()) {
                score += 10;
            } else if (resource.domain.toLowerCase().includes(group.domain.toLowerCase()) ||
                group.domain.toLowerCase().includes(resource.domain.toLowerCase())) {
                score += 5;
            }

            // Title relevance
            const titleLower = resource.title.toLowerCase();
            keywords.forEach(keyword => {
                if (titleLower.includes(keyword.toLowerCase())) {
                    score += 3;
                }
            });

            // Description relevance
            const descLower = resource.description.toLowerCase();
            keywords.forEach(keyword => {
                if (descLower.includes(keyword.toLowerCase())) {
                    score += 2;
                }
            });

            // Tag matches
            if (resource.tags && resource.tags.length > 0) {
                resource.tags.forEach(tag => {
                    if (keywords.some(k => tag.toLowerCase().includes(k.toLowerCase()))) {
                        score += 2;
                    }
                });
            }

            // Popularity boost
            score += Math.log(resource.likeCount + 1) * 0.5;
            score += Math.log(resource.views + 1) * 0.3;

            // Boost resources explicitly shared to this group
            try {
                if (resource.groups && Array.isArray(resource.groups)) {
                    if (resource.groups.some(g => g.toString() === groupId.toString())) {
                        score += 15; // strong boost for group-shared resources
                    }
                }
            } catch (e) {
                // ignore
            }

            return { ...resource.toObject(), relevanceScore: score };
        });

        // Sort by relevance score
        scoredResources.sort((a, b) => b.relevanceScore - a.relevanceScore);

        // Categorize resources by type
        const categorized = {
            videos: scoredResources.filter(r =>
                r.type === 'Video' ||
                r.url.includes('youtube.com') ||
                r.url.includes('youtu.be') ||
                r.url.includes('vimeo.com')
            ),
            documents: scoredResources.filter(r =>
                r.type === 'Documentation' ||
                r.type === 'Book' ||
                r.url.endsWith('.pdf') ||
                r.url.endsWith('.doc') ||
                r.url.endsWith('.docx')
            ),
            articles: scoredResources.filter(r =>
                r.type === 'Article' ||
                (!r.type || r.type === 'Article')
            ),
            courses: scoredResources.filter(r =>
                r.type === 'Course' ||
                r.url.includes('course') ||
                r.url.includes('udemy') ||
                r.url.includes('coursera')
            ),
            tools: scoredResources.filter(r =>
                r.type === 'Tool'
            ),
            all: scoredResources,
        };

        // Generate AI summary/recommendation
        const aiRecommendation = generateAIRecommendation(groupContext, categorized);

        // Try to enrich the recommendation using Gemini (optional)
        try {
            const cacheEntry = aiCache.get(groupId);
            const now = Date.now();
            if (cacheEntry && (now - cacheEntry.ts) < AI_CACHE_TTL) {
                aiRecommendation.enriched = cacheEntry.enriched;
            } else if (!aiInFlight.has(groupId)) {
                // mark in-flight to avoid duplicate concurrent calls
                aiInFlight.add(groupId);
                try {
                    const topTitles = (categorized.all || []).slice(0, 8).map(r => `- ${r.title} (${r.url || r.type || 'no-url'})`).join('\n');
                    const prompt = `You are an assistant that enhances a set of curated learning resources for a study group.\n\nGroup: ${group.name}\nDomain: ${group.domain}\nDescription: ${group.description || ''}\n\nTop resources:\n${topTitles}\n\nPlease suggest up to 5 additional high-quality resources (YouTube videos, documentation links, official docs or courses) and provide a short reason for each. Output plainly.`;
                    const enriched = await enrichRecommendationsWithGemini(prompt);
                    if (enriched) {
                        aiRecommendation.enriched = enriched;
                        aiCache.set(groupId, { enriched, ts: Date.now() });
                    }
                } finally {
                    aiInFlight.delete(groupId);
                }
            }
        } catch (e) {
            console.error('Gemini enrichment failed:', e.message || e);
        }

        res.status(200).json({
            group: {
                id: group._id,
                name: group.name,
                domain: group.domain,
            },
            recommendation: aiRecommendation,
            resources: {
                all: categorized.all.slice(0, 50), // Top 50 most relevant
                videos: categorized.videos.slice(0, 20),
                documents: categorized.documents.slice(0, 20),
                articles: categorized.articles.slice(0, 20),
                courses: categorized.courses.slice(0, 20),
                tools: categorized.tools.slice(0, 20),
            },
            stats: {
                total: categorized.all.length,
                videos: categorized.videos.length,
                documents: categorized.documents.length,
                articles: categorized.articles.length,
                courses: categorized.courses.length,
                tools: categorized.tools.length,
            },
        });
    } catch (error) {
        console.error('AI recommendation error:', error);
        res.status(500).json({
            message: 'Error generating AI recommendations',
            error: error.message
        });
    }
};

// Extract keywords from text for semantic matching
function extractKeywords(text) {
    if (!text) return [];

    // Common stop words to filter out
    const stopWords = new Set([
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
        'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
        'should', 'could', 'may', 'might', 'must', 'can', 'this', 'that',
        'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'study',
        'group', 'learn', 'learning', 'platform', 'connect', 'join', 'member',
    ]);

    // Extract words
    const words = text
        .toLowerCase()
        .replace(/[^\w\s]/g, ' ')
        .split(/\s+/)
        .filter(word => word.length > 2 && !stopWords.has(word));

    // Remove duplicates and return
    return [...new Set(words)].slice(0, 10); // Top 10 keywords
}

// Generate AI-powered recommendation text
function generateAIRecommendation(groupContext, categorized) {
    const { name, domain, description } = groupContext;

    const recommendations = [];

    if (categorized.videos.length > 0) {
        recommendations.push({
            type: 'videos',
            count: categorized.videos.length,
            message: `Found ${categorized.videos.length} video resources perfect for ${name}. These include tutorials, lectures, and demonstrations related to ${domain}.`,
        });
    }

    if (categorized.documents.length > 0) {
        recommendations.push({
            type: 'documents',
            count: categorized.documents.length,
            message: `Discover ${categorized.documents.length} documentation and reference materials tailored for ${domain} learning.`,
        });
    }

    if (categorized.courses.length > 0) {
        recommendations.push({
            type: 'courses',
            count: categorized.courses.length,
            message: `Explore ${categorized.courses.length} structured courses designed to enhance your ${domain} skills.`,
        });
    }

    if (categorized.articles.length > 0) {
        recommendations.push({
            type: 'articles',
            count: categorized.articles.length,
            message: `Access ${categorized.articles.length} articles and guides covering various aspects of ${domain}.`,
        });
    }

    const summary = recommendations.length > 0
        ? `Based on your group's focus on ${domain}, we've curated ${categorized.all.length} highly relevant resources. These materials are specifically selected to support your learning journey in ${name}.`
        : `We're continuously adding resources for ${domain}. Check back soon for curated content!`;

    return {
        summary,
        recommendations,
        suggestedTopics: extractSuggestedTopics(domain, description),
    };
}

// Extract suggested topics based on domain
function extractSuggestedTopics(domain, description) {
    const domainLower = domain.toLowerCase();
    const descLower = (description || '').toLowerCase();

    const topics = [];

    // Web Development topics
    if (domainLower.includes('web') || domainLower.includes('frontend') || domainLower.includes('backend')) {
        topics.push('HTML/CSS', 'JavaScript', 'React', 'Node.js', 'API Development');
        if (descLower.includes('react') || descLower.includes('frontend')) {
            topics.push('React Hooks', 'State Management', 'Component Design');
        }
        if (descLower.includes('node') || descLower.includes('backend')) {
            topics.push('Express.js', 'Database Design', 'REST APIs');
        }
    }

    // Data Science topics
    if (domainLower.includes('data') || domainLower.includes('machine learning') || domainLower.includes('ai')) {
        topics.push('Python', 'Data Analysis', 'Machine Learning', 'Statistics');
    }

    // Mobile Development
    if (domainLower.includes('mobile') || domainLower.includes('android') || domainLower.includes('ios')) {
        topics.push('React Native', 'Flutter', 'Mobile UI/UX', 'App Architecture');
    }

    // General programming
    if (domainLower.includes('programming') || domainLower.includes('coding')) {
        topics.push('Algorithms', 'Data Structures', 'Problem Solving', 'Best Practices');
    }

    return topics.slice(0, 5); // Top 5 topics
}

