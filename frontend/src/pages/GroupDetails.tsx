import { useParams, Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  MessageSquare,
  BookOpen,
  Trophy,
  ArrowLeft,
  UserPlus,
  Loader2,
  Bookmark,
  Flame,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import GroupChat from "@/components/GroupChat";
import AIResources from "@/components/AIResources";

const GroupDetails = () => {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["group", id],
    queryFn: async () => {
      const response = await api.get(`/groups/${id}`);
      return response.data.group;
    },
    enabled: Boolean(id),
  });

  const group = data;

  const joinMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/groups/${id}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group", id] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      refreshUser();
    },
  });

  const leaveMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/groups/${id}/leave`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["group", id] });
      queryClient.invalidateQueries({ queryKey: ["groups"] });
      refreshUser();
    },
  });

  const isMember = Boolean(
    user &&
    group?.members?.some((member: any) => (member._id?.toString() || member.id) === user.id)
  );

  const handleJoinLeave = () => {
    if (!user) return;
    if (isMember) {
      leaveMutation.mutate();
    } else {
      joinMutation.mutate();
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <Button variant="ghost" className="mb-6" asChild>
          <Link to="/groups">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Groups
          </Link>
        </Button>

        {isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : isError || !group ? (
          <Card className="animate-fade-in">
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-2xl font-semibold mb-2">Group not found</h3>
              <p className="text-muted-foreground mb-6">
                The group you are looking for might have been removed.
              </p>
              <Button asChild>
                <Link to="/groups">Browse Groups</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="mb-8 animate-fade-in">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 rounded-2xl gradient-hero flex items-center justify-center shadow-glow flex-shrink-0">
                      <Users className="w-10 h-10 text-white" />
                    </div>
                    <div>
                      <h1 className="text-3xl font-bold mb-2">{group.name}</h1>
                      <p className="text-muted-foreground mb-3">{group.description}</p>
                      <div className="flex flex-wrap gap-2">
                        <Badge>{group.domain}</Badge>
                        <Badge variant="outline">{group.level}</Badge>
                        <Badge variant="outline">
                          <Users className="w-3 h-3 mr-1" />
                          {group.memberCount || group.members?.length || 0} members
                        </Badge>
                      </div>
                    </div>
                  </div>
                  {user && (
                    <Button
                      size="lg"
                      className={isMember ? "" : "gradient-hero"}
                      variant={isMember ? "outline" : "default"}
                      disabled={joinMutation.isPending || leaveMutation.isPending}
                      onClick={handleJoinLeave}
                    >
                      {joinMutation.isPending || leaveMutation.isPending ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : isMember ? (
                        <>Leave Group</>
                      ) : (
                        <><UserPlus className="mr-2 h-5 w-5" /> Join Group</>
                      )}
                    </Button>
                  )}
                  {!user && (
                    <Button size="lg" className="gradient-hero" asChild>
                      <Link to="/">Sign in to join</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {isMember ? (
              <Tabs defaultValue="challenges" className="animate-fade-in">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  <TabsTrigger value="challenges">
                    <Trophy className="w-4 h-4 mr-2" />
                    Challenges
                  </TabsTrigger>
                  <TabsTrigger value="resources">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Resources
                  </TabsTrigger>
                  <TabsTrigger value="members">
                    <Users className="w-4 h-4 mr-2" />
                    Members
                  </TabsTrigger>
                  <TabsTrigger value="chat">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Chat
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="challenges">
                  {group.challenges?.length ? (
                    <div className="grid md:grid-cols-2 gap-4">
                      {group.challenges.map((challenge: any) => (
                        <Card key={challenge._id} className="hover-lift">
                          <CardContent className="p-6 space-y-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="text-lg font-semibold mb-1">{challenge.title}</h3>
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {challenge.description}
                                </p>
                              </div>
                              <Badge variant="outline" className="text-primary border-primary">
                                {challenge.difficulty}
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                              <span>{challenge.xp} XP</span>
                              <span>{challenge.deadlineText || `${challenge.daysLeft} days left`}</span>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                              <Link to={`/challenges/${challenge._id}`}>Open</Link>
                            </Button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <Card>
                      <CardContent className="p-10 text-center text-muted-foreground">
                        <Trophy className="w-12 h-12 mx-auto mb-4" />
                        No group-specific challenges yet.
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="resources">
                  <AIResources
                    groupId={id!}
                    groupName={group.name}
                    groupDomain={group.domain}
                  />
                </TabsContent>

                <TabsContent value="members">
                  <div className="grid md:grid-cols-2 gap-4">
                    {group.members?.map((member: any) => (
                      <Card key={member._id} className="hover-lift">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4">
                            <Avatar className="w-16 h-16">
                              <AvatarFallback className="gradient-hero text-white text-lg">
                                {member.name
                                  ?.split(" ")
                                  .map((n: string) => n[0])
                                  .join("") || "U"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold">{member.name}</h3>
                                {group.creator &&
                                  (group.creator._id === member._id || group.creator.id === member.id) && (
                                    <Badge variant="secondary">Admin</Badge>
                                  )}
                              </div>
                              <p className="text-sm text-muted-foreground">{member.email}</p>
                            </div>
                            <Badge variant="outline">
                              <Flame className="w-3 h-3 mr-1 text-orange-500" />
                              {member.streak || 0}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="chat">
                  <GroupChat groupId={id!} />
                </TabsContent>
              </Tabs>
            ) : (
              <Card className="animate-fade-in">
                <CardContent className="p-12 text-center">
                  <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-2xl font-semibold mb-2">Join to Access Group Content</h3>
                  <p className="text-muted-foreground mb-6">
                    Become a member to view challenges, resources, and members list.
                  </p>
                  {user ? (
                    <Button
                      size="lg"
                      className="gradient-hero"
                      disabled={joinMutation.isPending}
                      onClick={() => joinMutation.mutate()}
                    >
                      {joinMutation.isPending ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <><UserPlus className="mr-2 h-5 w-5" /> Join This Group</>
                      )}
                    </Button>
                  ) : (
                    <Button size="lg" className="gradient-hero" asChild>
                      <Link to="/">Sign in to join</Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default GroupDetails;
