import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import {
  Trophy,
  Users,
  Award,
  TrendingUp,
  Flame,
  MapPin,
  Target,
  BookOpen,
  Loader2,
  Edit,
  Check,
  Shield,
  Settings,
  Database,
  FileText,
} from "lucide-react";
import api from "@/lib/api";

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { isProfileComplete, refreshUser } = useAuth();
  const queryClient = useQueryClient();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [formData, setFormData] = useState({ country: "", domain: "" });

  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      const response = await api.get("/auth/me");
      return response.data.user;
    },
  });

  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["currentUserStats"],
    queryFn: async () => {
      const response = await api.get("/users/stats/me");
      return response.data.stats;
    },
    enabled: userData?.role !== "admin", // Only fetch for students
  });

  // Fetch admin stats if user is admin
  const { data: adminStatsData, isLoading: adminStatsLoading } = useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      const response = await api.get("/admin/stats");
      return response.data.stats;
    },
    enabled: userData?.role === "admin",
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: { country: string; domain: string }) => {
      const response = await api.put("/users/profile", data);
      return response.data;
    },
    onSuccess: async () => {
      setIsEditOpen(false);
      setIsCompleteDialogOpen(false);
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully",
      });
      // Invalidate and refetch user data
      await queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
      await refreshUser();
      // Wait a bit for state to update, then check if profile is complete
      setTimeout(async () => {
        try {
          const response = await api.get("/auth/me");
          const updatedUser = response.data.user;
          if (updatedUser.role === "admin") {
            navigate("/admin");
          } else if (updatedUser.country && updatedUser.domain) {
            navigate("/dashboard");
          }
        } catch (error) {
          console.error("Error checking profile completion:", error);
        }
      }, 500);
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.data?.message || error.message || "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  // Initialize form data when user loads - MUST be before early returns
  useEffect(() => {
    if (userData) {
      setFormData({
        country: userData.country || "",
        domain: userData.domain || "",
      });
    }
  }, [userData]);

  const loading = userLoading || (userData?.role === "admin" ? adminStatsLoading : statsLoading);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const user = userData;
  const isAdmin = user?.role === "admin";

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Unable to load profile details.
      </div>
    );
  }

  // Admins don't need profile completion
  const profileComplete = isAdmin ? true : isProfileComplete(user);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Admins don't need domain, but students do
    if (!isAdmin && (!formData.country || !formData.domain)) {
      toast({
        title: "Validation error",
        description: "Please fill in both country and domain fields",
        variant: "destructive",
      });
      return;
    }
    updateProfileMutation.mutate(formData);
  };

  // Admin stats
  const adminStats = adminStatsData
    ? [
        {
          icon: Users,
          label: "Total Users",
          value: adminStatsData.totalUsers || 0,
          color: "text-blue-600",
        },
        {
          icon: BookOpen,
          label: "Total Groups",
          value: adminStatsData.totalGroups || 0,
          color: "text-green-600",
        },
        {
          icon: Trophy,
          label: "Total Challenges",
          value: adminStatsData.totalChallenges || 0,
          color: "text-yellow-600",
        },
        {
          icon: FileText,
          label: "Total Resources",
          value: adminStatsData.totalResources || 0,
          color: "text-purple-600",
        },
      ]
    : [];

  // Student stats
  const studentStats = [
    {
      icon: Trophy,
      label: "Challenges Completed",
      value: user.completedChallenges?.length || 0,
      color: "text-yellow-600",
    },
    {
      icon: Users,
      label: "Groups Joined",
      value: user.groups?.length || 0,
      color: "text-blue-600",
    },
    {
      icon: Award,
      label: "Badges Earned",
      value: user.badges?.length || 0,
      color: "text-purple-600",
    },
    {
      icon: TrendingUp,
      label: "XP Needed",
      value: Math.max(statsData?.xpNeeded || 0, 0),
      color: "text-emerald-600",
    },
  ];

  const stats = isAdmin ? adminStats : studentStats;
  const progressPercentage = statsData?.progressPercentage || 0;
  const nextLevelXP = statsData?.nextLevelXP || (user.level + 1) * 500;

  const badges = user.badges || [];
  const groups = user.groups || [];

  const recentChallengeActivity = (user.completedChallenges || [])
    .slice(-5)
    .reverse()
    .map((entry: any) => ({
      id: `challenge-${entry.challenge?._id || entry.challenge}`,
      title: entry.challenge?.title || "Completed challenge",
      completedAt: entry.completedAt,
      xpEarned: entry.xpEarned,
    }));

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 space-y-8">
        {!profileComplete && !isAdmin && (
          <Card className="animate-fade-in border-orange-500 bg-orange-50 dark:bg-orange-950/20">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2 text-orange-900 dark:text-orange-100">
                    Complete Your Profile
                  </h3>
                  <p className="text-sm text-orange-800 dark:text-orange-200 mb-4">
                    Please add your country and domain to continue to your dashboard.
                  </p>
                </div>
                <Dialog open={isCompleteDialogOpen} onOpenChange={setIsCompleteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gradient-hero">
                      <Edit className="w-4 h-4 mr-2" />
                      Complete Profile
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Complete Your Profile</DialogTitle>
                      <DialogDescription>
                        Add your country and domain to continue.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="complete-country">Country</Label>
                        <Input
                          id="complete-country"
                          value={formData.country}
                          onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                          placeholder="e.g., India"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="complete-domain">Domain</Label>
                        <Input
                          id="complete-domain"
                          value={formData.domain}
                          onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                          placeholder="e.g., Web Development, Data Science"
                          required
                        />
                      </div>
                      <Button type="submit" className="w-full gradient-hero" disabled={updateProfileMutation.isPending}>
                        {updateProfileMutation.isPending ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Updating...
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4 mr-2" />
                            Save & Continue
                          </>
                        )}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="animate-fade-in">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-6">
              <Avatar className="w-32 h-32 border-4 border-primary shadow-lg">
                <AvatarFallback className="gradient-hero text-white text-4xl">
                  {user.name
                    .split(" ")
                    .map((n: string) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-4">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h1 className="text-3xl font-bold">{user.name}</h1>
                      {isAdmin && (
                        <Badge className="bg-primary text-primary-foreground">
                          <Shield className="w-3 h-3 mr-1" />
                          Admin
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground mb-2">{user.email}</p>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      {!isAdmin && (
                        <>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {user.country || "Not set"}
                          </span>
                          {user.domain && (
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="w-4 h-4" />
                              {user.domain}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Target className="w-4 h-4" />
                            Level {user.level}
                          </span>
                        </>
                      )}
                      {isAdmin && (
                        <span className="inline-flex items-center gap-1">
                          <Settings className="w-4 h-4" />
                          Administrator Account
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Edit className="w-4 h-4 mr-2" />
                          Edit Profile
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Edit Profile</DialogTitle>
                          <DialogDescription>
                            {isAdmin
                              ? "Update your profile information."
                              : "Update your country and domain information."}
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                          {!isAdmin && (
                            <>
                              <div className="space-y-2">
                                <Label htmlFor="edit-country">Country</Label>
                                <Input
                                  id="edit-country"
                                  value={formData.country}
                                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                  placeholder="e.g., India"
                                  required
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="edit-domain">Domain</Label>
                                <Input
                                  id="edit-domain"
                                  value={formData.domain}
                                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                                  placeholder="e.g., Web Development, Data Science"
                                  required
                                />
                              </div>
                            </>
                          )}
                          {isAdmin && (
                            <div className="space-y-2">
                              <Label htmlFor="edit-country">Country (Optional)</Label>
                              <Input
                                id="edit-country"
                                value={formData.country}
                                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                placeholder="e.g., India"
                              />
                            </div>
                          )}
                          <Button type="submit" className="w-full gradient-hero" disabled={updateProfileMutation.isPending}>
                            {updateProfileMutation.isPending ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Updating...
                              </>
                            ) : (
                              <>
                                <Check className="w-4 h-4 mr-2" />
                                Save Changes
                              </>
                            )}
                          </Button>
                        </form>
                      </DialogContent>
                    </Dialog>
                    <Badge variant="outline" className="text-sm">
                      Member since {new Date(user.createdAt).toLocaleDateString()}
                    </Badge>
                  </div>
                </div>

                {!isAdmin && (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Level</p>
                        <p className="text-2xl font-bold text-primary">{user.level}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Total XP</p>
                        <p className="text-2xl font-bold text-primary">{user.xp}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Current Streak</p>
                        <div className="flex items-center gap-1">
                          <Flame className="w-5 h-5 text-orange-500" />
                          <span className="text-2xl font-bold">{user.streak}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Next Level</p>
                        <p className="text-2xl font-bold text-primary">{nextLevelXP} XP</p>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground">Level {user.level} Progress</span>
                        <span className="font-semibold">{progressPercentage.toFixed(0)}%</span>
                      </div>
                      <Progress value={progressPercentage} className="h-3" />
                    </div>
                  </>
                )}
                {isAdmin && (
                  <div className="mt-4">
                    <Button
                      onClick={() => navigate("/admin")}
                      className="gradient-hero"
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Go to Admin Dashboard
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card
              key={stat.label}
              className="hover-lift animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <stat.icon className={`w-8 h-8 ${stat.color}`} />
                  <p className="text-3xl font-bold">{stat.value}</p>
                </div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {!isAdmin && (
          <div className="grid lg:grid-cols-2 gap-8">
            <Card className="animate-slide-up">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-primary" />
                  Badges
                </CardTitle>
              </CardHeader>
              <CardContent>
                {badges.length ? (
                  <div className="flex flex-wrap gap-2">
                    {badges.map((badge: string) => (
                      <Badge key={badge} variant="secondary">
                        {badge}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No badges earned yet.</p>
                )}
              </CardContent>
            </Card>

            <Card className="animate-slide-up" style={{ animationDelay: "100ms" }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Groups
                </CardTitle>
              </CardHeader>
              <CardContent>
                {groups.length ? (
                  <div className="space-y-3">
                    {groups.map((group: any) => (
                      <div key={group._id} className="p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold">{group.name}</p>
                            <p className="text-sm text-muted-foreground">{group.domain}</p>
                          </div>
                          <Badge variant="outline">{group.level}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">You haven't joined any groups yet.</p>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2 animate-slide-up" style={{ animationDelay: "200ms" }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentChallengeActivity.length ? (
                  <div className="space-y-4">
                    {recentChallengeActivity.map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Trophy className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium mb-1">{activity.title}</p>
                          <p className="text-sm text-muted-foreground">
                            Earned {activity.xpEarned} XP • {new Date(activity.completedAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No completed challenges yet.</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;

