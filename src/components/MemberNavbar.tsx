import { Home, Users, Dumbbell, LogOut } from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const MemberNavbar = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({ title: "Logged out successfully" });
    navigate("/auth");
  };

  const navItems = [
    { to: "/home", icon: Home, label: "Home" },
    { to: "/trainers", icon: Users, label: "Trainers" },
    { to: "/machines", icon: Dumbbell, label: "Equipment" },
  ];

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Dumbbell className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-foreground">Gym Portal</span>
          </div>

          <div className="flex items-center gap-1">
            {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className="flex items-center gap-2 px-4 py-2 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              activeClassName="bg-primary text-primary-foreground font-semibold"
            >
                <item.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </NavLink>
            ))}
            
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="ml-2"
            >
              <LogOut className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default MemberNavbar;
