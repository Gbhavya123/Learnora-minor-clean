import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import CreateChallengeForm from "@/components/CreateChallengeForm";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import {
  Users,
  Settings,
  Shield,
  UserPlus,
  UserMinus,
  Trash2,
  Edit,
  Search,
  TrendingUp,
  BookOpen,
  Trophy,
  FileText,
  Loader2,
  Check,
  X,
  MoreVertical,
  Plus,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Admin = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("users");

  // Fetch admin stats
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["adminStats"],
    queryFn: async () => {
      const response = await api.get("/admin/stats");
      return response.data.stats;
    },
  });

  // Fetch all users
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["adminUsers", searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) {
        params.set("search", searchQuery);
      }
      const response = await api.get(`/admin/users${params.toString() ? `?${params}` : ""}`);
      return response.data;
    },
  });

  // Fetch all groups
  const { data: groupsData } = useQuery({
    queryKey: ["adminGroups"],
    queryFn: async () => {
      const response = await api.get("/admin/groups");
      return response.data;
    },
  });

  // Fetch all challenges
  const { data: challengesData } = useQuery({
    queryKey: ["adminChallenges"],
    queryFn: async () => {
      const response = await api.get("/admin/challenges");
      return response.data;
    },
  });

  // Fetch all resources
  const { data: resourcesData } = useQuery({
    queryKey: ["adminResources"],
    queryFn: async () => {
      const response = await api.get("/admin/resources");
      return response.data;
    },
  });

  // Toggle user status mutation
  const toggleUserStatusMutation = useMutation({
    mutationFn: async (userId: string) => {
      const response = await api.post(`/admin/users/${userId}/toggle-status`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      toast({
        title: "Success",
        description: "User status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.data?.message || "Failed to update user status",
        variant: "destructive",
      });
    },
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      await api.delete(`/admin/users/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      toast({
        title: "Success",
        description: "User deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.data?.message || "Failed to delete user",
        variant: "destructive",
      });
    },
  });

  // Delete group mutation
  const deleteGroupMutation = useMutation({
    mutationFn: async (groupId: string) => {
      await api.delete(`/admin/groups/${groupId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminGroups"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      toast({
        title: "Success",
        description: "Group deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.data?.message || "Failed to delete group",
        variant: "destructive",
      });
    },
  });

  // Remove member from group mutation
  const removeMemberMutation = useMutation({
    mutationFn: async ({ groupId, userId }: { groupId: string; userId: string }) => {
      await api.delete(`/groups/${groupId}/members/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminGroups"] });
      toast({
        title: "Success",
        description: "Member removed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.data?.message || "Failed to remove member",
        variant: "destructive",
      });
    },
  });

  // Delete challenge mutation
  const deleteChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      await api.delete(`/admin/challenges/${challengeId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminChallenges"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      toast({
        title: "Success",
        description: "Challenge deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.data?.message || "Failed to delete challenge",
        variant: "destructive",
      });
    },
  });

  // Delete resource mutation
  const deleteResourceMutation = useMutation({
    mutationFn: async (resourceId: string) => {
      await api.delete(`/admin/resources/${resourceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminResources"] });
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
      toast({
        title: "Success",
        description: "Resource deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.data?.message || "Failed to delete resource",
        variant: "destructive",
      });
    },
  });

  const stats = statsData || {
    totalUsers: 0,
    totalStudents: 0,
    totalAdmins: 0,
    activeUsers: 0,
    totalGroups: 0,
    totalChallenges: 0,
    totalResources: 0,
    totalXP: 0,
  };

  const users = usersData?.users || [];
  const groups = groupsData?.groups || [];
  const challenges = challengesData?.challenges || [];
  const resources = resourcesData?.resources || [];

  const handleToggleStatus = (userId: string) => {
    if (confirm("Are you sure you want to change this user's status?")) {
      toggleUserStatusMutation.mutate(userId);
    }
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    if (confirm(`Are you sure you want to delete user "${userName}"? This action cannot be undone.`)) {
      deleteUserMutation.mutate(userId);
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 space-y-8">
        {/* Header */}
        <div className="animate-fade-in">
          <h1 className="text-4xl font-bold mb-2">
            Admin <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">Dashboard</span>
          </h1>
          <p className="text-muted-foreground">Manage users, groups, challenges, and resources</p>
        </div>

        {/* Stats Cards */}
        {statsLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="animate-fade-in">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Users</p>
                    <p className="text-2xl font-bold">{stats.totalUsers}</p>
                  </div>
                  <Users className="w-8 h-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card className="animate-fade-in" style={{ animationDelay: "100ms" }}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Students</p>
                    <p className="text-2xl font-bold">{stats.totalStudents}</p>
                  </div>
                  <UserPlus className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            <Card className="animate-fade-in" style={{ animationDelay: "200ms" }}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Groups</p>
                    <p className="text-2xl font-bold">{stats.totalGroups}</p>
                  </div>
                  <BookOpen className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
            <Card className="animate-fade-in" style={{ animationDelay: "300ms" }}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Resources</p>
                    <p className="text-2xl font-bold">{stats.totalResources}</p>
                  </div>
                  <FileText className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="groups">Groups</TabsTrigger>
            <TabsTrigger value="challenges">Challenges</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Manage all users, activate/deactivate accounts, and delete users</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8 w-64"
                      />
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {usersLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>XP</TableHead>
                        <TableHead>Level</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((userItem: any) => (
                        <TableRow key={userItem.id || userItem._id}>
                          <TableCell className="font-medium">{userItem.name}</TableCell>
                          <TableCell>{userItem.email}</TableCell>
                          <TableCell>
                            <Badge variant={userItem.role === "admin" ? "default" : "secondary"}>
                              {userItem.role === "admin" ? "Admin" : "Student"}
                            </Badge>
                          </TableCell>
                          <TableCell>{userItem.xp || 0}</TableCell>
                          <TableCell>{userItem.level || 1}</TableCell>
                          <TableCell>
                            <Badge variant={userItem.isActive !== false ? "default" : "destructive"}>
                              {userItem.isActive !== false ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleToggleStatus(userItem.id || userItem._id)}
                                >
                                  {userItem.isActive !== false ? (
                                    <>
                                      <UserMinus className="mr-2 h-4 w-4" />
                                      Deactivate
                                    </>
                                  ) : (
                                    <>
                                      <UserPlus className="mr-2 h-4 w-4" />
                                      Activate
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteUser(userItem.id || userItem._id, userItem.name)}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Groups Tab */}
          <TabsContent value="groups" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Groups</CardTitle>
                <CardDescription>View and manage all study groups</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {groups.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No groups found</p>
                  ) : (
                    groups.map((group: any) => (
                      <div key={group._id || group.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold">{group.name}</h3>
                            <p className="text-sm text-muted-foreground">{group.description}</p>
                            <div className="flex gap-2 mt-2">
                              <Badge variant="outline">{group.domain}</Badge>
                              <Badge variant="outline">{group.memberCount || group.members?.length || 0} members</Badge>
                            </div>
                            {group.members && group.members.length > 0 && (
                              <div className="mt-3">
                                <p className="text-sm font-medium mb-2">Members:</p>
                                <div className="flex flex-wrap gap-2">
                                  {group.members.map((member: any) => (
                                    <div key={member._id || member.id} className="flex items-center gap-2 px-2 py-1 bg-muted rounded">
                                      <span className="text-sm">{member.name || member.email}</span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-5 w-5 p-0 text-destructive hover:text-destructive"
                                        onClick={() => {
                                          if (confirm(`Remove ${member.name || member.email} from this group?`)) {
                                            removeMemberMutation.mutate({
                                              groupId: group._id || group.id,
                                              userId: member._id || member.id,
                                            });
                                          }
                                        }}
                                      >
                                        <X className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => {
                                    if (confirm(`Delete group "${group.name}"? This action cannot be undone.`)) {
                                      deleteGroupMutation.mutate(group._id || group.id);
                                    }
                                  }}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Challenges Tab */}
          <TabsContent value="challenges" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>All Challenges</CardTitle>
                    <CardDescription>View and manage all learning challenges</CardDescription>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="gradient-hero">
                        <Trophy className="mr-2 h-4 w-4" />
                        Create Challenge
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Create New Challenge</DialogTitle>
                        <DialogDescription>
                          Create a new learning challenge for students
                        </DialogDescription>
                      </DialogHeader>
                      <CreateChallengeForm
                        onSuccess={() => {
                          queryClient.invalidateQueries({ queryKey: ["adminChallenges"] });
                          queryClient.invalidateQueries({ queryKey: ["adminStats"] });
                        }}
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {challenges.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No challenges found</p>
                  ) : (
                    challenges.map((challenge: any) => (
                      <div key={challenge._id || challenge.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold">{challenge.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">{challenge.description}</p>
                            <div className="flex gap-2 mt-2 flex-wrap">
                              <Badge variant="outline">{challenge.xp} XP</Badge>
                              <Badge variant="outline">{challenge.difficulty}</Badge>
                              <Badge variant="outline">{challenge.type}</Badge>
                              <Badge variant={challenge.isActive !== false ? "default" : "destructive"}>
                                {challenge.isActive !== false ? "Active" : "Inactive"}
                              </Badge>
                              <Badge variant="secondary">
                                {challenge.participantCount || challenge.participants?.length || 0} participants
                              </Badge>
                            </div>
                            {challenge.deadline && (
                              <p className="text-xs text-muted-foreground mt-2">
                                Deadline: {new Date(challenge.deadline).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => {
                                    if (confirm(`Delete challenge "${challenge.title}"? This action cannot be undone.`)) {
                                      deleteChallengeMutation.mutate(challenge._id || challenge.id);
                                    }
                                  }}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>All Resources</CardTitle>
                <CardDescription>View and manage all learning resources</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {resources.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No resources found</p>
                  ) : (
                    resources.map((resource: any) => (
                      <div key={resource._id || resource.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold">{resource.title}</h3>
                            <p className="text-sm text-muted-foreground">{resource.description}</p>
                            <div className="flex gap-2 mt-2">
                              <Badge variant="outline">{resource.type}</Badge>
                              <Badge variant="outline">{resource.domain}</Badge>
                              <Badge variant="outline">{resource.likeCount || 0} likes</Badge>
                              {resource.isFeatured && (
                                <Badge variant="default">Featured</Badge>
                              )}
                            </div>
                            {resource.url && (
                              <a
                                href={resource.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-primary hover:underline mt-2 inline-block"
                              >
                                View Resource →
                              </a>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => {
                                    if (confirm(`Delete resource "${resource.title}"? This action cannot be undone.`)) {
                                      deleteResourceMutation.mutate(resource._id || resource.id);
                                    }
                                  }}
                                  className="text-destructive"
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;


