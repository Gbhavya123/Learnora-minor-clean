import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trophy, Medal, Award, TrendingUp, Flame, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

const Leaderboard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const response = await api.get("/leaderboard");
      return response.data;
    },
  });

  const leaderboard = data?.leaderboard ?? [];
  const stats = data?.stats ?? { totalUsers: 0, totalXP: 0, maxStreak: 0, topXP: 0 };
  const topUsers = leaderboard.slice(0, 3);
  const otherUsers = leaderboard.slice(3);

  // If there are no 'other' users (<= 3 total), show available users in the table
  const tableUsers = otherUsers.length > 0 ? otherUsers : leaderboard;

  const getAvatarFallback = (name: string) =>
    name
      ?.split(" ")
      .map((n) => n[0])
      .join("") || "U";

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-8 h-8 text-yellow-500" />;
      case 2:
        return <Medal className="w-8 h-8 text-gray-400" />;
      case 3:
        return <Medal className="w-8 h-8 text-amber-600" />;
      default:
        return <span className="text-2xl font-bold text-muted-foreground">#{rank}</span>;
    }
  };

  const getRankBg = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-to-r from-yellow-100 to-yellow-50 border-yellow-300";
      case 2:
        return "bg-gradient-to-r from-gray-100 to-gray-50 border-gray-300";
      case 3:
        return "bg-gradient-to-r from-amber-100 to-amber-50 border-amber-300";
      default:
        return "";
    }
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Global{" "}
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Leaderboard
            </span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Top learners from around the world competing and growing together
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
              <Card className="animate-fade-in" style={{ animationDelay: "100ms" }}>
                <CardContent className="pt-6 text-center">
                  <TrendingUp className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">{stats.totalUsers}</p>
                  <p className="text-sm text-muted-foreground">Active Learners</p>
                </CardContent>
              </Card>
              <Card className="animate-fade-in" style={{ animationDelay: "150ms" }}>
                <CardContent className="pt-6 text-center">
                  <Trophy className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">{stats.topXP}</p>
                  <p className="text-sm text-muted-foreground">Highest XP</p>
                </CardContent>
              </Card>
              <Card className="animate-fade-in" style={{ animationDelay: "200ms" }}>
                <CardContent className="pt-6 text-center">
                  <Flame className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                  <p className="text-2xl font-bold">{stats.maxStreak}</p>
                  <p className="text-sm text-muted-foreground">Longest Streak</p>
                </CardContent>
              </Card>
              <Card className="animate-fade-in" style={{ animationDelay: "250ms" }}>
                <CardContent className="pt-6 text-center">
                  <Award className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">{stats.totalXP}</p>
                  <p className="text-sm text-muted-foreground">Total XP Earned</p>
                </CardContent>
              </Card>
            </div>

            {topUsers.length > 0 && (
              <div className="grid md:grid-cols-3 gap-6 mb-12 max-w-5xl mx-auto">
                {topUsers.map((user, index) => (
                  <Card
                    key={user.rank}
                    className={`hover-lift animate-slide-up ${getRankBg(user.rank)} border-2`}
                    style={{
                      animationDelay: `${index * 100}ms`,
                      order: user.rank === 1 ? 0 : user.rank === 2 ? -1 : 1,
                    }}
                  >
                    <CardContent className="pt-8 text-center">
                      <div className="flex justify-center mb-4">{getRankIcon(user.rank)}</div>
                      <Avatar className="w-20 h-20 mx-auto mb-4 border-4 border-white shadow-lg">
                        <AvatarFallback className="gradient-hero text-white text-2xl">
                          {getAvatarFallback(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <h3 className="text-xl font-bold mb-1">{user.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{user.country || "Unknown"}</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-center gap-2">
                          <TrendingUp className="w-4 h-4 text-primary" />
                          <span className="font-bold text-primary text-xl">{user.xp} XP</span>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                          <Flame className="w-4 h-4 text-orange-500" />
                          <span>{user.streak || 0} day streak</span>
                        </div>
                        {user.challengesCompleted !== undefined && (
                          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                            <Trophy className="w-4 h-4 text-yellow-500" />
                            <span>{user.challengesCompleted} challenges</span>
                          </div>
                        )}
                        {user.isActiveToday && (
                          <Badge variant="default" className="bg-green-500">
                            Active Today
                          </Badge>
                        )}
                      </div>
                      <Badge variant="outline">{user.domain || "General"}</Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Card className="animate-fade-in">
              <CardContent className="p-0">
                <ScrollArea className="h-[500px]">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="border-b bg-muted/50 sticky top-0 z-10">
                        <tr>
                          <th className="px-6 py-4 text-left text-sm font-semibold">Rank</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold">User</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold">Country</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold">Domain</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold">XP</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold">Streak</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold">Challenges</th>
                          <th className="px-6 py-4 text-left text-sm font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tableUsers.length > 0 ? (
                          tableUsers.map((user, index) => (
                            <tr
                              key={user.rank}
                              className="border-b hover:bg-muted/30 transition-colors animate-fade-in"
                              style={{ animationDelay: `${index * 30}ms` }}
                            >
                              <td className="px-6 py-4">
                                <span className="text-lg font-bold text-muted-foreground">
                                  #{user.rank}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <Avatar>
                                    <AvatarFallback className="gradient-hero text-white">
                                      {getAvatarFallback(user.name)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="font-semibold">{user.name}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-muted-foreground">{user.country || "Unknown"}</td>
                              <td className="px-6 py-4">
                                <Badge variant="outline">{user.domain || "General"}</Badge>
                              </td>
                              <td className="px-6 py-4">
                                <span className="font-bold text-primary">{user.xp}</span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <Flame className="w-4 h-4 text-orange-500" />
                                  <span>{user.streak || 0} days</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <Trophy className="w-4 h-4 text-yellow-500" />
                                  <span>{user.challengesCompleted || 0}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                {user.isActiveToday ? (
                                  <Badge variant="default" className="bg-green-500">Active</Badge>
                                ) : (
                                  <Badge variant="outline">
                                    {user.daysSinceActive === 0 ? "Today" : `${user.daysSinceActive || 0}d ago`}
                                  </Badge>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={8} className="p-6 text-center text-muted-foreground">
                              No users to display on the leaderboard yet.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
