import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen,
  Video,
  FileText,
  GraduationCap,
  Wrench,
  Sparkles,
  ExternalLink,
  Loader2,
  Bookmark,
  TrendingUp,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface AIResourcesProps {
  groupId: string;
  groupName: string;
  groupDomain: string;
}

const AIResources = ({ groupId, groupName, groupDomain }: AIResourcesProps) => {
  const [activeTab, setActiveTab] = useState("all");

  const { data, isLoading, isError } = useQuery({
    queryKey: ["aiResources", groupId],
    queryFn: async () => {
      const response = await api.get(`/ai/groups/${groupId}/resources`);
      return response.data;
    },
    enabled: Boolean(groupId),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card>
        <CardContent className="p-10 text-center text-muted-foreground">
          <BookOpen className="w-12 h-12 mx-auto mb-4" />
          <p>Unable to load AI recommendations. Please try again later.</p>
        </CardContent>
      </Card>
    );
  }

  // Be tolerant to slightly different shapes from backend
  const resources = data?.resources || data?.data?.resources || {};
  const recommendation = data?.recommendation || data?.recommendations || data?.data?.recommendation || null;
  const stats = data?.stats || data?.data?.stats || {};

  const getResourceIcon = (type: string) => {
    switch (type) {
      case "Video":
        return <Video className="w-5 h-5" />;
      case "Documentation":
      case "Book":
        return <FileText className="w-5 h-5" />;
      case "Course":
        return <GraduationCap className="w-5 h-5" />;
      case "Tool":
        return <Wrench className="w-5 h-5" />;
      default:
        return <BookOpen className="w-5 h-5" />;
    }
  };

  const getResourceColor = (type: string) => {
    switch (type) {
      case "Video":
        return "bg-red-100 text-red-700 border-red-300 dark:bg-red-950 dark:text-red-300";
      case "Documentation":
      case "Book":
        return "bg-blue-100 text-blue-700 border-blue-300 dark:bg-blue-950 dark:text-blue-300";
      case "Course":
        return "bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-950 dark:text-purple-300";
      case "Tool":
        return "bg-green-100 text-green-700 border-green-300 dark:bg-green-950 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  const renderResourceCard = (resource: any) => (
    <Card key={resource._id} className="hover-lift transition-all">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <div className={`p-2 rounded-lg ${getResourceColor(resource.type)}`}>
                {getResourceIcon(resource.type)}
              </div>
              <h3 className="font-semibold text-lg line-clamp-1">{resource.title}</h3>
              {resource.relevanceScore > 5 && (
                <Badge variant="secondary" className="ml-auto">
                  <Sparkles className="w-3 h-3 mr-1" />
                  AI Recommended
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {resource.description}
            </p>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge variant="outline" className="text-xs">
                {resource.type}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {resource.difficulty || "All Levels"}
              </Badge>
              {resource.likeCount > 0 && (
                <Badge variant="outline" className="text-xs">
                  <Bookmark className="w-3 h-3 mr-1" />
                  {resource.likeCount} likes
                </Badge>
              )}
              {resource.views > 0 && (
                <Badge variant="outline" className="text-xs">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {resource.views} views
                </Badge>
              )}
            </div>
            {resource.tags && resource.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-3">
                {resource.tags.slice(0, 3).map((tag: string, idx: number) => (
                  <span
                    key={idx}
                    className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          <Button
            size="sm"
            className="flex-shrink-0"
            asChild
          >
            <a
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1"
            >
              Open
              <ExternalLink className="w-3 h-3" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* AI Recommendation Summary */}
      {recommendation && (
        <Card className="gradient-hero border-0 text-white">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-6 h-6" />
              <CardTitle className="text-white">AI-Powered Recommendations</CardTitle>
            </div>
            <CardDescription className="text-white/90">
              {recommendation.summary}
            </CardDescription>
          </CardHeader>
          {recommendation.recommendations && recommendation.recommendations.length > 0 && (
            <CardContent>
              <div className="grid md:grid-cols-2 gap-3">
                {recommendation.recommendations.map((rec: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-lg bg-white/10 backdrop-blur-sm">
                    <p className="text-sm font-medium">{rec.message}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* Gemini enriched suggestions (if available) */}
      {recommendation?.enriched && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5" />
              <CardTitle>AI Suggested Additions</CardTitle>
            </div>
            <CardDescription className="text-muted-foreground">
              Suggestions generated by Gemini (may include extra videos, docs or courses)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="prose max-w-none text-sm text-muted-foreground whitespace-pre-wrap">
              {recommendation.enriched}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Resource Statistics */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <BookOpen className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <Video className="w-6 h-6 mx-auto mb-2 text-red-500" />
              <p className="text-2xl font-bold">{stats.videos}</p>
              <p className="text-xs text-muted-foreground">Videos</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <FileText className="w-6 h-6 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">{stats.documents}</p>
              <p className="text-xs text-muted-foreground">Docs</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <BookOpen className="w-6 h-6 mx-auto mb-2 text-orange-500" />
              <p className="text-2xl font-bold">{stats.articles}</p>
              <p className="text-xs text-muted-foreground">Articles</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <GraduationCap className="w-6 h-6 mx-auto mb-2 text-purple-500" />
              <p className="text-2xl font-bold">{stats.courses}</p>
              <p className="text-xs text-muted-foreground">Courses</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <Wrench className="w-6 h-6 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">{stats.tools}</p>
              <p className="text-xs text-muted-foreground">Tools</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Categorized Resources */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">
            All ({stats?.total || 0})
          </TabsTrigger>
          <TabsTrigger value="videos">
            <Video className="w-4 h-4 mr-2" />
            Videos ({stats?.videos || 0})
          </TabsTrigger>
          <TabsTrigger value="documents">
            <FileText className="w-4 h-4 mr-2" />
            Docs ({stats?.documents || 0})
          </TabsTrigger>
          <TabsTrigger value="articles">
            <BookOpen className="w-4 h-4 mr-2" />
            Articles ({stats?.articles || 0})
          </TabsTrigger>
          <TabsTrigger value="courses">
            <GraduationCap className="w-4 h-4 mr-2" />
            Courses ({stats?.courses || 0})
          </TabsTrigger>
          <TabsTrigger value="tools">
            <Wrench className="w-4 h-4 mr-2" />
            Tools ({stats?.tools || 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4 mt-6">
          {resources?.all?.length > 0 ? (
            resources.all.map(renderResourceCard)
          ) : (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground">
                <BookOpen className="w-12 h-12 mx-auto mb-4" />
                <p>No resources found for this group yet.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="videos" className="space-y-4 mt-6">
          {resources?.videos?.length > 0 ? (
            resources.videos.map(renderResourceCard)
          ) : (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground">
                <Video className="w-12 h-12 mx-auto mb-4" />
                <p>No video resources found yet.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="documents" className="space-y-4 mt-6">
          {resources?.documents?.length > 0 ? (
            resources.documents.map(renderResourceCard)
          ) : (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-4" />
                <p>No document resources found yet.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="articles" className="space-y-4 mt-6">
          {resources?.articles?.length > 0 ? (
            resources.articles.map(renderResourceCard)
          ) : (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground">
                <BookOpen className="w-12 h-12 mx-auto mb-4" />
                <p>No article resources found yet.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="courses" className="space-y-4 mt-6">
          {resources?.courses?.length > 0 ? (
            resources.courses.map(renderResourceCard)
          ) : (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground">
                <GraduationCap className="w-12 h-12 mx-auto mb-4" />
                <p>No course resources found yet.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="tools" className="space-y-4 mt-6">
          {resources?.tools?.length > 0 ? (
            resources.tools.map(renderResourceCard)
          ) : (
            <Card>
              <CardContent className="p-10 text-center text-muted-foreground">
                <Wrench className="w-12 h-12 mx-auto mb-4" />
                <p>No tool resources found yet.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AIResources;

