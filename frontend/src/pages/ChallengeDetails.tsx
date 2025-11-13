import { useParams, Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import {
  Trophy,
  Clock,
  Target,
  ArrowLeft,
  Zap,
  Users,
  CheckCircle2,
  Loader2,
  Award,
  Calendar,
  FileText,
  BookOpen,
} from "lucide-react";

const ChallengeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["challenge", id],
    queryFn: async () => {
      const response = await api.get(`/challenges/${id}`);
      return response.data.challenge;
    },
    enabled: Boolean(id),
  });

  const challenge = data;

  const joinMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/challenges/${id}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["challenge", id] });
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      toast({
        title: "Success",
        description: "You have joined this challenge!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.data?.message || "Failed to join challenge",
        variant: "destructive",
      });
    },
  });

  const completeMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post(`/challenges/${id}/complete`);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["challenge", id] });
      queryClient.invalidateQueries({ queryKey: ["challenges"] });
      queryClient.invalidateQueries({ queryKey: ["userStats"] });
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      toast({
        title: "🎉 Challenge Completed!",
        description: `You earned ${data.xpEarned} XP${data.dailyBonus > 0 ? ` + ${data.dailyBonus} daily bonus` : ""}! Total: ${data.totalXPEarned} XP`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.data?.message || "Failed to complete challenge",
        variant: "destructive",
      });
    },
  });

  const isParticipant = challenge?.participants?.some(
    (p: any) => (p.user._id || p.user.id) === user?.id
  );

  const participant = challenge?.participants?.find(
    (p: any) => (p.user._id || p.user.id) === user?.id
  );

  const isCompleted = participant?.status === "completed";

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !challenge) {
    return (
      <div className="min-h-screen py-8">
        <div className="container mx-auto px-4">
          <Card>
            <CardContent className="p-12 text-center">
              <Trophy className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-2xl font-semibold mb-2">Challenge not found</h3>
              <p className="text-muted-foreground mb-6">
                The challenge you are looking for might have been removed.
              </p>
              <Button asChild>
                <Link to="/challenges">Browse Challenges</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <Button variant="ghost" className="mb-6" asChild>
          <Link to="/challenges">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Challenges
          </Link>
        </Button>

        <Card className="mb-6 animate-fade-in">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-16 h-16 rounded-2xl gradient-hero flex items-center justify-center shadow-glow flex-shrink-0">
                    <Trophy className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-3xl mb-2">{challenge.title}</CardTitle>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className={difficultyColor(challenge.difficulty)}>
                        {challenge.difficulty}
                      </Badge>
                      <Badge variant="outline">{challenge.type}</Badge>
                      {!challenge.isActive && (
                        <Badge variant="destructive">Inactive</Badge>
                      )}
                    </div>
                  </div>
                </div>
                <CardDescription className="text-base">{challenge.description}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
                <Zap className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">XP Reward</p>
                  <p className="text-2xl font-bold">{challenge.xp} XP</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
                <Clock className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Deadline</p>
                  <p className="text-lg font-semibold">
                    {challenge.deadlineText || `${challenge.daysLeft} days left`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/50">
                <Users className="w-6 h-6 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Participants</p>
                  <p className="text-2xl font-bold">
                    {challenge.participantCount || challenge.participants?.length || 0}
                  </p>
                </div>
              </div>
            </div>

            {challenge.requirements && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Requirements
                </h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{challenge.requirements}</p>
              </div>
            )}

            {challenge.resources && challenge.resources.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Resources
                </h3>
                <div className="space-y-2">
                  {challenge.resources.map((resource: string, index: number) => (
                    <a
                      key={index}
                      href={resource}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3 rounded-lg border hover:bg-muted transition-colors"
                    >
                      <span className="text-primary hover:underline">{resource}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-4">
              {!isParticipant ? (
                <Button
                  size="lg"
                  className="gradient-hero flex-1"
                  disabled={joinMutation.isPending || !challenge.isActive}
                  onClick={() => joinMutation.mutate()}
                >
                  {joinMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Joining...
                    </>
                  ) : (
                    <>
                      <Target className="w-5 h-5 mr-2" />
                      Join Challenge
                    </>
                  )}
                </Button>
              ) : isCompleted ? (
                <div className="flex-1 p-6 rounded-lg bg-green-50 dark:bg-green-950/20 border-2 border-green-500">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                    <div>
                      <p className="font-semibold text-green-900 dark:text-green-100">
                        Challenge Completed! 🎉
                      </p>
                      <p className="text-sm text-green-700 dark:text-green-300">
                        You earned {participant?.xpEarned || challenge.xp} XP for completing this challenge
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <Button
                  size="lg"
                  className="gradient-hero flex-1"
                  disabled={completeMutation.isPending || !challenge.isActive}
                  onClick={() => {
                    if (confirm("Mark this challenge as completed? You will earn XP!")) {
                      completeMutation.mutate();
                    }
                  }}
                >
                  {completeMutation.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Completing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5 mr-2" />
                      Mark as Completed
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {challenge.participants && challenge.participants.length > 0 && (
          <Card className="animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Participants ({challenge.participants.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                {challenge.participants.map((participant: any) => (
                  <div
                    key={participant.user._id || participant.user.id}
                    className="flex items-center gap-3 p-3 rounded-lg border"
                  >
                    <Avatar>
                      <AvatarFallback>
                        {participant.user.name
                          ?.split(" ")
                          .map((n: string) => n[0])
                          .join("") || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-semibold">{participant.user.name}</p>
                      <p className="text-sm text-muted-foreground">{participant.user.email}</p>
                    </div>
                    <Badge
                      variant={
                        participant.status === "completed"
                          ? "default"
                          : participant.status === "in-progress"
                          ? "secondary"
                          : "outline"
                      }
                    >
                      {participant.status === "completed" ? (
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                      ) : null}
                      {participant.status === "completed"
                        ? "Completed"
                        : participant.status === "in-progress"
                        ? "In Progress"
                        : "Abandoned"}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ChallengeDetails;

