import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, Package, Dumbbell, TrendingUp } from "lucide-react";
import AdminSidebar from "@/components/AdminSidebar";
import Footer from "@/components/Footer";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [stats, setStats] = useState({
    brokenMachines: 0,
    lowInventory: 0,
    totalTrainers: 0,
    totalMembers: 0,
  });
  const [sqlQuery, setSqlQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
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

    if (profile?.role !== "admin") {
      navigate("/home");
    }
  };

  const loadStats = async () => {
    const [machines, inventory, trainers, members] = await Promise.all([
      supabase.from("machines").select("*").eq("is_operational", false),
      supabase.from("inventory").select("*"),
      supabase.from("trainers").select("id"),
      supabase.from("profiles").select("id").eq("role", "member"),
    ]);

    const lowStock = inventory.data?.filter(
      (item) => item.count <= item.restock_level
    ).length || 0;

    setStats({
      brokenMachines: machines.data?.length || 0,
      lowInventory: lowStock,
      totalTrainers: trainers.data?.length || 0,
      totalMembers: members.data?.length || 0,
    });

    setSqlQuery(
      `SELECT COUNT(*) as broken_count 
FROM machines 
WHERE is_operational = false;

Result: ${machines.data?.length || 0} broken machines`
    );
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />
      
      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold mb-8 text-foreground">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="shadow-card border-border hover:shadow-glow transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Broken Machines
                  </CardTitle>
                  <AlertCircle className="h-5 w-5 text-destructive" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{stats.brokenMachines}</div>
                  <p className="text-xs text-muted-foreground mt-1">Need maintenance</p>
                </CardContent>
              </Card>

              <Card className="shadow-card border-border hover:shadow-glow transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Low Inventory
                  </CardTitle>
                  <Package className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{stats.lowInventory}</div>
                  <p className="text-xs text-muted-foreground mt-1">Items to restock</p>
                </CardContent>
              </Card>

              <Card className="shadow-card border-border hover:shadow-glow transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Trainers
                  </CardTitle>
                  <Dumbbell className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{stats.totalTrainers}</div>
                  <p className="text-xs text-muted-foreground mt-1">Active trainers</p>
                </CardContent>
              </Card>

              <Card className="shadow-card border-border hover:shadow-glow transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Members
                  </CardTitle>
                  <TrendingUp className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{stats.totalMembers}</div>
                  <p className="text-xs text-muted-foreground mt-1">Active members</p>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-card border-border">
              <CardHeader>
                <CardTitle className="text-foreground">SQL Query View</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-secondary p-4 rounded-lg text-sm text-secondary-foreground overflow-x-auto">
                  {sqlQuery}
                </pre>
              </CardContent>
            </Card>
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
};

export default Dashboard;
