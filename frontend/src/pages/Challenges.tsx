import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trophy, Search, Clock, Award, Zap, Target, Loader2 } from "lucide-react";
import api from "@/lib/api";

const useDebounce = (value: string, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debounced;
};

const difficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case "Beginner":
      return "bg-green-100 text-green-700 border-green-300";
    case "Intermediate":
      return "bg-yellow-100 text-yellow-700 border-yellow-300";
    case "Advanced":
      return "bg-red-100 text-red-700 border-red-300";
    default:
      return "bg-gray-100 text-gray-700 border-gray-300";
  }
};

const Challenges = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery);
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["challenges", debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }
      const response = await api.get(`/challenges${params.toString() ? `?${params}` : ""}`);
      return response.data;
    },
  });

  const challenges = data?.challenges ?? [];

  const joinMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      await api.post(`/challenges/${challengeId}/join`);
    },
    onSuccess: (_data, challengeId) => {
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      queryClient.invalidateQueries({ queryKey: ["challenge", challengeId] });
    },
  });

  const stats = useMemo(() => {
    if (!challenges.length) {
      return { total: 0, xp: 0, participants: 0, types: 0 };
    }
    return {
      total: challenges.length,
      xp: challenges.reduce((sum: number, challenge: any) => sum + (challenge.xp || 0), 0),
      participants: challenges.reduce((sum: number, challenge: any) => sum + (challenge.participantCount || 0), 0),
      types: new Set(challenges.map((challenge: any) => challenge.type)).size,
    };
  }, [challenges]);

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-4xl font-bold mb-2">Learning Challenges</h1>
          <p className="text-muted-foreground text-lg">
            Complete challenges to earn XP, badges, and climb the leaderboard
          </p>
        </div>

        <div className="mb-8 animate-fade-in" style={{ animationDelay: "100ms" }}>
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search challenges by title or type..."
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
              <Trophy className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Active Challenges</p>
            </CardContent>
          </Card>
          <Card className="animate-fade-in" style={{ animationDelay: "200ms" }}>
            <CardContent className="pt-6 text-center">
              <Award className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats.xp}</p>
              <p className="text-sm text-muted-foreground">Total XP Available</p>
            </CardContent>
          </Card>
          <Card className="animate-fade-in" style={{ animationDelay: "250ms" }}>
            <CardContent className="pt-6 text-center">
              <Target className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats.participants}</p>
              <p className="text-sm text-muted-foreground">Participants Joined</p>
            </CardContent>
          </Card>
          <Card className="animate-fade-in" style={{ animationDelay: "300ms" }}>
            <CardContent className="pt-6 text-center">
              <Zap className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-2xl font-bold">{stats.types}</p>
              <p className="text-sm text-muted-foreground">Challenge Types</p>
            </CardContent>
          </Card>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : challenges.length ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {challenges.map((challenge: any, index: number) => (
              <Card
                key={challenge._id}
                className="hover-lift animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center shadow-glow">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <Badge variant="outline" className={difficultyColor(challenge.difficulty)}>
                      {challenge.difficulty}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl">{challenge.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {challenge.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1 text-primary">
                        <Zap className="w-4 h-4" />
                        <span className="font-semibold">{challenge.xp} XP</span>
                      </div>
                      <Badge variant="outline">{challenge.type}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{challenge.deadlineText || `${challenge.daysLeft} days left`}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Award className="w-4 h-4" />
                      <span>{challenge.participantCount || challenge.participants?.length || 0} participants</span>
                    </div>
                    <div className="flex gap-2">
                      <Button className="flex-1" asChild>
                        <Link to={`/challenges/${challenge._id}`}>Details</Link>
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1"
                        disabled={joinMutation.isPending && joinMutation.variables === challenge._id}
                        onClick={() => joinMutation.mutate(challenge._id)}
                      >
                        {joinMutation.isPending && joinMutation.variables === challenge._id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          "Join"
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-2xl font-semibold mb-2">No challenges found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search criteria
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Challenges;
