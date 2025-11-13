import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Users, Search, Plus, TrendingUp, Globe, Lock, Loader2, Check } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

const useDebounce = (value: string, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

const Groups = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery);
  const queryClient = useQueryClient();
  const { user, refreshUser } = useAuth();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["groups", debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }
      const response = await api.get(`/groups${params.toString() ? `?${params}` : ""}`);
      return response.data;
    },
  });

  const groups = data?.groups ?? [];

  const joinMutation = useMutation({
    mutationFn: async (groupId: string) => {
      await api.post(`/groups/${groupId}/join`);
    },
    onSuccess: (_data, groupId) => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["group", groupId] });
      refreshUser();
    },
  });

  const leaveMutation = useMutation({
    mutationFn: async (groupId: string) => {
      await api.post(`/groups/${groupId}/leave`);
    },
    onSuccess: (_data, groupId) => {
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      queryClient.invalidateQueries({ queryKey: ["group", groupId] });
      refreshUser();
    },
  });

  const stats = useMemo(() => {
    if (!groups.length) {
      return {
        totalGroups: 0,
        activeMembers: 0,
        trending: 0,
        domains: 0,
      };
    }

    return {
      totalGroups: groups.length,
      activeMembers: groups.reduce((sum: number, group: any) => sum + (group.memberCount || group.members?.length || 0), 0),
      trending: groups.filter((group: any) => group.trending).length,
      domains: new Set(groups.map((group: any) => group.domain)).size,
    };
  }, [groups]);

  const renderJoinButton = (group: any) => {
    const memberIds = (group.members || []).map((member: any) => member._id?.toString() || member.id);
    const isMember = user ? memberIds.includes(user.id) : false;

    if (!user) {
      return (
        <Button className="w-full" asChild>
          <Link to="/">Sign in to join</Link>
        </Button>
      );
    }

    if (isMember) {
      return (
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" asChild>
            <Link to={`/groups/${group._id}`}>View Group</Link>
          </Button>
          <Button
            variant="ghost"
            className="flex-1"
            disabled={leaveMutation.isPending && leaveMutation.variables === group._id}
            onClick={() => leaveMutation.mutate(group._id)}
          >
            {leaveMutation.isPending && leaveMutation.variables === group._id ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Leave"
            )}
          </Button>
        </div>
      );
    }

    return (
      <Button
        className="w-full"
        disabled={joinMutation.isPending && joinMutation.variables === group._id}
        onClick={() => joinMutation.mutate(group._id)}
      >
        {joinMutation.isPending && joinMutation.variables === group._id ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>Join Group<Check className="w-4 h-4 ml-2" /></>
        )}
      </Button>
    );
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 animate-fade-in">
          <div>
            <h1 className="text-4xl font-bold mb-2">Study Groups</h1>
            <p className="text-muted-foreground text-lg">
              Join domain-specific groups and collaborate with peers worldwide
            </p>
          </div>
          <Button size="lg" className="gradient-hero" asChild>
            <Link to="/groups/create">
              <Plus className="mr-2 h-5 w-5" />
              Create Group
            </Link>
          </Button>
        </div>

        <div className="mb-8 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name or domain..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-lg"
            />
            {isFetching && (
              <Loader2 className="absolute right-3 top-3 h-5 w-5 animate-spin text-muted-foreground" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="animate-fade-in" style={{ animationDelay: "150ms" }}>
            <CardContent className="pt-6 text-center">
              <p className="text-3xl font-bold text-primary">{stats.totalGroups}</p>
              <p className="text-sm text-muted-foreground">Total Groups</p>
            </CardContent>
          </Card>
          <Card className="animate-fade-in" style={{ animationDelay: "200ms" }}>
            <CardContent className="pt-6 text-center">
              <p className="text-3xl font-bold text-primary">{stats.activeMembers}</p>
              <p className="text-sm text-muted-foreground">Active Members</p>
            </CardContent>
          </Card>
          <Card className="animate-fade-in" style={{ animationDelay: "250ms" }}>
            <CardContent className="pt-6 text-center">
              <p className="text-3xl font-bold text-primary">{stats.trending}</p>
              <p className="text-sm text-muted-foreground">Trending Now</p>
            </CardContent>
          </Card>
          <Card className="animate-fade-in" style={{ animationDelay: "300ms" }}>
            <CardContent className="pt-6 text-center">
              <p className="text-3xl font-bold text-primary">{stats.domains}</p>
              <p className="text-sm text-muted-foreground">Domains</p>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : groups.length ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group: any, index: number) => (
              <Card
                key={group._id}
                className="hover-lift animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex gap-2">
                      {group.trending && (
                        <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                          <TrendingUp className="w-3 h-3 mr-1" />
                          Trending
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardTitle className="text-xl">{group.name}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {group.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{group.memberCount || group.members?.length || 0} members</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline">{group.domain}</Badge>
                      <Badge variant="outline">{group.level}</Badge>
                      {group.isPublic ? (
                        <Badge variant="outline" className="text-green-600 border-green-600">
                          <Globe className="w-3 h-3 mr-1" />
                          Public
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-orange-600 border-orange-600">
                          <Lock className="w-3 h-3 mr-1" />
                          Private
                        </Badge>
                      )}
                    </div>
                    {renderJoinButton(group)}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-2xl font-semibold mb-2">No groups found</h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your search or create a new group
            </p>
            <Button asChild>
              <Link to="/groups/create">Create New Group</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Groups;
