import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import {
  Users,
  Trophy,
  BookOpen,
  Target,
  TrendingUp,
  Flame,
  Award,
  Plus,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";

const Dashboard = () => {
  const { user } = useAuth();

  // Fetch user stats
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['userStats'],
    queryFn: async () => {
      const response = await api.get('/users/stats/me');
      return response.data.stats;
    },
    enabled: !!user,
  });

  // Fetch user rank
  const { data: rankData } = useQuery({
    queryKey: ['userRank'],
    queryFn: async () => {
      const response = await api.get('/leaderboard/rank');
      return response.data;
    },
    enabled: !!user,
  });

  // Fetch recommended groups
  const { data: groupsData } = useQuery({
    queryKey: ['groups', 'recommended'],
    queryFn: async () => {
      const response = await api.get('/groups?limit=3');
      return response.data.groups || [];
    },
  });

  // Fetch active challenges
  const { data: challengesData } = useQuery({
    queryKey: ['challenges', 'active'],
    queryFn: async () => {
      const response = await api.get('/challenges?limit=3');
      return response.data.challenges || [];
    },
  });

  if (statsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const userStats = statsData || { xp: 0, level: 1, streak: 0, nextLevelXP: 500, xpNeeded: 500 };
  const progressPercentage = (userStats.xp / userStats.nextLevelXP) * 100;
  const recommendedGroups = groupsData || [];
  const activeChallenges = challengesData || [];

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 space-y-8">
        {/* Welcome Section */}
        <div className="animate-fade-in">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">{user?.name || 'User'}</span>! 👋
          </h1>
          <p className="text-muted-foreground text-lg">Continue your learning journey and reach new heights</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover-lift animate-fade-in">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total XP</p>
                  <p className="text-3xl font-bold">{userStats.xp}</p>
                </div>
                <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="mt-4">
                <Progress value={progressPercentage} className="h-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  {userStats.nextLevelXP - userStats.xp} XP to Level {userStats.level + 1}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-lift animate-fade-in" style={{ animationDelay: "100ms" }}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Current Streak</p>
                  <p className="text-3xl font-bold">{userStats.streak} days</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center">
                  <Flame className="w-6 h-6 text-orange-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-lift animate-fade-in" style={{ animationDelay: "200ms" }}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Global Rank</p>
                  <p className="text-3xl font-bold">#{rankData?.rank || 'N/A'}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-lift animate-fade-in" style={{ animationDelay: "300ms" }}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Current Level</p>
                  <p className="text-3xl font-bold">{userStats.level}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Award className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4">
          <Button asChild size="lg" className="gradient-hero h-auto py-4">
            <Link to="/groups" className="flex items-center justify-between w-full">
              <span className="flex items-center">
                <Users className="mr-2 h-5 w-5" />
                Join a Group
              </span>
              <Plus className="h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-auto py-4">
            <Link to="/challenges" className="flex items-center justify-between w-full">
              <span className="flex items-center">
                <Target className="mr-2 h-5 w-5" />
                Take Challenge
              </span>
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-auto py-4">
            <Link to="/resources" className="flex items-center justify-between w-full">
              <span className="flex items-center">
                <BookOpen className="mr-2 h-5 w-5" />
                Browse Resources
              </span>
              <ArrowRight className="h-5 w-5" />
            </Link>
          </Button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recommended Groups */}
          <Card className="animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="mr-2 h-5 w-5 text-primary" />
                Recommended Groups
              </CardTitle>
              <CardDescription>AI-suggested groups based on your interests</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendedGroups.length > 0 ? (
                <>
                  {recommendedGroups.map((group: any) => (
                    <div
                      key={group._id || group.id}
                      className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <div>
                        <p className="font-semibold">{group.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {group.memberCount || 0} members • {group.domain}
                        </p>
                      </div>
                      <Button size="sm" asChild>
                        <Link to={`/groups/${group._id || group.id}`}>Join</Link>
                      </Button>
                    </div>
                  ))}
                  <Button variant="ghost" className="w-full" asChild>
                    <Link to="/groups">View All Groups →</Link>
                  </Button>
                </>
              ) : (
                <p className="text-muted-foreground text-center py-4">No groups available</p>
              )}
            </CardContent>
          </Card>

          {/* Active Challenges */}
          <Card className="animate-slide-up" style={{ animationDelay: "100ms" }}>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Target className="mr-2 h-5 w-5 text-primary" />
                Active Challenges
              </CardTitle>
              <CardDescription>Complete challenges to earn XP and badges</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeChallenges.length > 0 ? (
                <>
                  {activeChallenges.map((challenge: any) => (
                    <div
                      key={challenge._id || challenge.id}
                      className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      <div>
                        <p className="font-semibold">{challenge.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {challenge.xp} XP • {challenge.deadlineText || challenge.daysLeft + ' days left'}
                        </p>
                      </div>
                      <Button size="sm" variant="outline" asChild>
                        <Link to={`/challenges/${challenge._id || challenge.id}`}>Start</Link>
                      </Button>
                    </div>
                  ))}
                  <Button variant="ghost" className="w-full" asChild>
                    <Link to="/challenges">View All Challenges →</Link>
                  </Button>
                </>
              ) : (
                <p className="text-muted-foreground text-center py-4">No active challenges</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
