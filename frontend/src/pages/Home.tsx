import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import {
  Users,
  Trophy,
  BookOpen,
  Sparkles,
  ArrowRight,
  Target,
  Globe,
  Zap,
  Award,
  MessageSquare,
  TrendingUp,
  Loader2,
} from "lucide-react";

const Home = () => {
  const { isAuthenticated, login, user } = useAuth();

  // Fetch real platform statistics
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ['platformStats'],
    queryFn: async () => {
      const response = await api.get('/stats');
      return response.data.stats;
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const features = [
    {
      icon: Users,
      title: "Peer Study Groups",
      description: "Join domain-specific groups and collaborate with learners worldwide",
    },
    {
      icon: Trophy,
      title: "Global Leaderboard",
      description: "Compete globally, earn XP, and climb the ranks with every achievement",
    },
    {
      icon: BookOpen,
      title: "Resource Library",
      description: "Access and share curated learning materials, notes, and tutorials",
    },
    {
      icon: Sparkles,
      title: "AI Recommendations",
      description: "Get personalized group and challenge suggestions powered by AI",
    },
    {
      icon: Target,
      title: "Learning Challenges",
      description: "Participate in coding challenges, quizzes, and project competitions",
    },
    {
      icon: MessageSquare,
      title: "Real-time Chat",
      description: "Connect instantly with group members through live messaging",
    },
  ];

  // Format stats with real data or fallback
  const stats = [
    { 
      number: statsData?.totalUsers 
        ? statsData.totalUsers >= 1000 
          ? `${(statsData.totalUsers / 1000).toFixed(1)}K+`
          : `${statsData.totalUsers}+`
        : "0+", 
      label: "Active Learners" 
    },
    { 
      number: statsData?.totalGroups 
        ? statsData.totalGroups >= 1000 
          ? `${(statsData.totalGroups / 1000).toFixed(1)}K+`
          : `${statsData.totalGroups}+`
        : "0+", 
      label: "Study Groups" 
    },
    { 
      number: statsData?.totalCountries 
        ? `${statsData.totalCountries}+`
        : "1+", 
      label: "Countries" 
    },
    { 
      number: statsData?.totalResources 
        ? statsData.totalResources >= 1000 
          ? `${(statsData.totalResources / 1000).toFixed(1)}K+`
          : `${statsData.totalResources}+`
        : "0+", 
      label: "Resources Shared" 
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-hero opacity-5"></div>
        <div className="container mx-auto px-4 py-20 md:py-32 relative">
          <div className="max-w-4xl mx-auto text-center space-y-8 animate-fade-in">


            <h1 className="text-5xl md:text-7xl font-bold leading-tight">
              Welcome to{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Learnora Connect
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Your official college learning platform. Collaborate with peers, join study groups, 
              participate in challenges, and track your academic progress.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              {!isAuthenticated ? (
                <GoogleLogin
                  onSuccess={(credentialResponse) => {
                    if (credentialResponse.credential) {
                      login(credentialResponse.credential);
                    }
                  }}
                  onError={() => {
                    console.error('Login Failed');
                  }}
                />
              ) : (
                <Button size="lg" className="gradient-hero text-lg px-8 shadow-glow" asChild>
                  <Link to={user?.role === "admin" ? "/admin" : "/dashboard"}>
                    {user?.role === "admin" ? "Go to Admin Dashboard" : "Go to Dashboard"}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
              )}
              <Button size="lg" variant="outline" className="text-lg px-8" asChild>
                <Link to="/groups">
                  Explore Groups
                  <Globe className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          {statsLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    {stat.number}
                  </div>
                  <div className="text-muted-foreground mt-2">{stat.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
         Features
              </span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Comprehensive features designed to enhance your learning experience and academic success
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="hover-lift border-2 transition-all animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 rounded-xl gradient-hero flex items-center justify-center shadow-glow">
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
             
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
           How It Works
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                step: "01",
                title: "Sign In with Google",
                description: "Use your college email to access the platform and create your profile",
              },
              {
                step: "02",
                title: "Join Study Groups & Challenges",
                description: "Connect with classmates, join domain-specific groups, and participate in academic challenges",
              },
              {
                step: "03",
                title: "Learn & Track Progress",
                description: "Access resources, complete challenges, earn XP, and track your academic achievements",
              },
            ].map((step, index) => (
              <div key={index} className="text-center space-y-4 animate-slide-up" style={{ animationDelay: `${index * 150}ms` }}>
                <div className="w-20 h-20 mx-auto rounded-2xl gradient-hero flex items-center justify-center text-3xl font-bold text-white shadow-glow">
                  {step.step}
                </div>
                <h3 className="text-2xl font-semibold">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Get Started Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Get Started{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Today
              </span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Join thousands of students already learning and growing together on our platform
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12">
            {[
              {
                icon: Users,
                title: "Create Your Profile",
                description: "Sign in with your college email and complete your profile to get started",
              },
              {
                icon: Target,
                title: "Join Groups & Challenges",
                description: "Connect with classmates, join study groups, and participate in academic challenges",
              },
              {
                icon: Trophy,
                title: "Earn XP & Climb Ranks",
                description: "Complete challenges, maintain daily streaks, and compete on the leaderboard",
              },
            ].map((item, index) => (
              <Card key={index} className="text-center hover-lift animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                <CardContent className="p-6 space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-2xl gradient-hero flex items-center justify-center shadow-glow">
                    <item.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <Card className="gradient-hero p-12 text-center shadow-glow">
            <div className="max-w-3xl mx-auto space-y-6 text-white">
              <Award className="w-16 h-16 mx-auto" />
              <h2 className="text-4xl md:text-5xl font-bold">
                Ready to Enhance Your Academic Journey?
              </h2>
              <p className="text-xl text-white/90">
                Join your college community. Start collaborating with peers, accessing resources, and achieving academic excellence.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                {!isAuthenticated ? (
                  <GoogleLogin
                    onSuccess={(credentialResponse) => {
                      if (credentialResponse.credential) {
                        login(credentialResponse.credential);
                      }
                    }}
                    onError={() => {
                      console.error('Login Failed');
                    }}
                  />
                ) : (
                  <Button size="lg" variant="secondary" className="text-lg px-8" asChild>
                    <Link to={user?.role === "admin" ? "/admin" : "/dashboard"}>
                      {user?.role === "admin" ? "Go to Admin Dashboard" : `Keep Learning, ${user?.name?.split(' ')[0] || 'Learner'}`}
                      <TrendingUp className="ml-2 w-5 h-5" />
                    </Link>
                  </Button>
                )}
                <Button size="lg" variant="outline" className="text-lg px-8 bg-white/10 border-white/20 text-white hover:bg-white/20" asChild>
                  <Link to="/leaderboard">
                    View Leaderboard
                  </Link>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default Home;
