import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Search, Upload, ThumbsUp, FileText, Video, Link as LinkIcon, Loader2 } from "lucide-react";
import api from "@/lib/api";

const useDebounce = (value: string, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debounced;
};

const Resources = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery);
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["resources", debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }
      const response = await api.get(`/resources${params.toString() ? `?${params}` : ""}`);
      return response.data.resources ?? [];
    },
  });

  const resources = data ?? [];

  const likeMutation = useMutation({
    mutationFn: async (resourceId: string) => {
      await api.post(`/resources/${resourceId}/like`);
    },
    onSuccess: (_data, resourceId) => {
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      queryClient.invalidateQueries({ queryKey: ["resource", resourceId] });
    },
  });

  const stats = useMemo(() => {
    if (!resources.length) {
      return { total: 0, likes: 0, categories: 0 };
    }
    return {
      total: resources.length,
      likes: resources.reduce((sum: number, resource: any) => sum + (resource.likeCount || 0), 0),
      categories: new Set(resources.map((resource: any) => resource.domain)).size,
    };
  }, [resources]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "PDF":
        return <FileText className="w-6 h-6 text-red-500" />;
      case "Video":
        return <Video className="w-6 h-6 text-blue-500" />;
      case "Link":
        return <LinkIcon className="w-6 h-6 text-green-500" />;
      default:
        return <BookOpen className="w-6 h-6 text-primary" />;
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case "PDF":
        return "bg-red-100 text-red-700 border-red-300";
      case "Video":
        return "bg-blue-100 text-blue-700 border-blue-300";
      case "Link":
        return "bg-green-100 text-green-700 border-green-300";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 animate-fade-in">
          <div>
            <h1 className="text-4xl font-bold mb-2">Resource Library</h1>
            <p className="text-muted-foreground text-lg">
              Access and share curated learning materials from the community
            </p>
          </div>
          <Button size="lg" className="gradient-hero" asChild>
            <Link to="/resources/upload">
              <Upload className="mr-2 h-5 w-5" />
              Upload Resource
            </Link>
          </Button>
        </div>

        {/* Search Bar */}
        <div className="mb-8 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search resources by title or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <Card className="animate-fade-in" style={{ animationDelay: "150ms" }}>
            <CardContent className="pt-6 text-center">
              <BookOpen className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total Resources</p>
            </CardContent>
          </Card>
          <Card className="animate-fade-in" style={{ animationDelay: "200ms" }}>
            <CardContent className="pt-6 text-center">
              <ThumbsUp className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats.likes}</p>
              <p className="text-sm text-muted-foreground">Total Likes</p>
            </CardContent>
          </Card>
          <Card className="animate-fade-in" style={{ animationDelay: "250ms" }}>
            <CardContent className="pt-6 text-center">
              <FileText className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats.categories}</p>
              <p className="text-sm text-muted-foreground">Domains Covered</p>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : resources.length ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((resource: any, index: number) => (
              <Card
                key={resource._id}
                className="hover-lift animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center">
                      {getTypeIcon(resource.type)}
                    </div>
                    <Badge variant="outline" className={getTypeBadgeColor(resource.type)}>
                      {resource.type}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl">{resource.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {resource.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Badge variant="outline">{resource.domain}</Badge>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>By {resource.createdBy?.name || "Unknown"}</span>
                      <span>{resource.difficulty}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <ThumbsUp className="w-4 h-4" />
                        <span>{resource.likeCount}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        variant="outline"
                        size="sm"
                        disabled={likeMutation.isPending && likeMutation.variables === resource._id}
                        onClick={() => likeMutation.mutate(resource._id)}
                      >
                        {likeMutation.isPending && likeMutation.variables === resource._id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <ThumbsUp className="w-4 h-4 mr-2" />
                            Like
                          </>
                        )}
                      </Button>
                      <Button className="flex-1" size="sm" asChild>
                        <a href={resource.url} target="_blank" rel="noopener noreferrer">
                          Open
                        </a>
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-2xl font-semibold mb-2">No resources found</h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your search or upload a new resource
            </p>
            <Button>
              <Upload className="mr-2 h-5 w-5" />
              Upload Resource
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Resources;
