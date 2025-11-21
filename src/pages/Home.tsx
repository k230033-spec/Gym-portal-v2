import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Dumbbell, Calendar } from "lucide-react";
import MemberNavbar from "@/components/MemberNavbar";
import Footer from "@/components/Footer";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const [profile, setProfile] = useState<any>(null);
  const [stats, setStats] = useState({
    totalTrainers: 0,
    totalMachines: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
    loadProfile();
    loadStats();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/auth");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .single();

    if (profile?.role === "admin") {
      navigate("/dashboard");
    }
  };

  const loadProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();
      setProfile(data);
    }
  };

  const loadStats = async () => {
    const [trainers, machines] = await Promise.all([
      supabase.from("trainers").select("id"),
      supabase.from("machines").select("id"),
    ]);

    setStats({
      totalTrainers: trainers.data?.length || 0,
      totalMachines: machines.data?.length || 0,
    });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <MemberNavbar />
      
      <main className="flex-1 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-foreground mb-2">
              Welcome, {profile?.full_name}!
            </h1>
            <p className="text-muted-foreground">
              Member since {profile?.join_date ? new Date(profile.join_date).toLocaleDateString() : "N/A"}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="shadow-card border-border">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Membership Type
                </CardTitle>
                <Calendar className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {profile?.membership_type || "Basic"}
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card border-border">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Available Trainers
                </CardTitle>
                <Users className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stats.totalTrainers}</div>
              </CardContent>
            </Card>

            <Card className="shadow-card border-border">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Equipment Available
                </CardTitle>
                <Dumbbell className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stats.totalMachines}</div>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-card border-border">
            <CardHeader>
              <CardTitle className="text-foreground">Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <button
                onClick={() => navigate("/trainers")}
                className="w-full text-left px-4 py-3 bg-secondary hover:bg-accent rounded-lg transition-colors text-foreground"
              >
                Browse Available Trainers →
              </button>
              <button
                onClick={() => navigate("/machines")}
                className="w-full text-left px-4 py-3 bg-secondary hover:bg-accent rounded-lg transition-colors text-foreground"
              >
                View Gym Equipment →
              </button>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Home;
