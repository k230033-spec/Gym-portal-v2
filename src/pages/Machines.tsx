import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, Edit, Trash, AlertCircle, CheckCircle } from "lucide-react";
import AdminSidebar from "@/components/AdminSidebar";
import MemberNavbar from "@/components/MemberNavbar";
import Footer from "@/components/Footer";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

const Machines = () => {
  const [machines, setMachines] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingMachine, setEditingMachine] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    condition: "",
    is_operational: true,
    last_maintenance: "",
  });

  useEffect(() => {
    checkAuth();
    loadMachines();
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

    setIsAdmin(profile?.role === "admin");
  };

  const loadMachines = async () => {
    const { data } = await supabase
      .from("machines")
      .select("*")
      .order("name");
    setMachines(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingMachine) {
        const { error } = await supabase
          .from("machines")
          .update(formData)
          .eq("id", editingMachine.id);
        if (error) throw error;
        toast({ title: "Machine updated successfully" });
      } else {
        const { error } = await supabase.from("machines").insert(formData);
        if (error) throw error;
        toast({ title: "Machine added successfully" });
      }

      setIsDialogOpen(false);
      setEditingMachine(null);
      setFormData({
        name: "",
        condition: "",
        is_operational: true,
        last_maintenance: "",
      });
      loadMachines();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this machine?")) return;

    try {
      const { error } = await supabase.from("machines").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Machine deleted successfully" });
      loadMachines();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (machine: any) => {
    setEditingMachine(machine);
    setFormData({
      name: machine.name,
      condition: machine.condition || "",
      is_operational: machine.is_operational,
      last_maintenance: machine.last_maintenance || "",
    });
    setIsDialogOpen(true);
  };

  const filteredMachines = machines.filter((machine) =>
    machine.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const content = (
    <main className="flex-1 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-foreground">Gym Equipment</h1>
          {isAdmin && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setEditingMachine(null);
                  setFormData({
                    name: "",
                    condition: "",
                    is_operational: true,
                    last_maintenance: "",
                  });
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Machine
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingMachine ? "Edit Machine" : "Add New Machine"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="condition">Condition</Label>
                    <Input
                      id="condition"
                      value={formData.condition}
                      onChange={(e) =>
                        setFormData({ ...formData, condition: e.target.value })
                      }
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="is_operational"
                      checked={formData.is_operational}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          is_operational: e.target.checked,
                        })
                      }
                      className="h-4 w-4"
                    />
                    <Label htmlFor="is_operational">Operational</Label>
                  </div>
                  <div>
                    <Label htmlFor="last_maintenance">Last Maintenance</Label>
                    <Input
                      id="last_maintenance"
                      type="date"
                      value={formData.last_maintenance}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          last_maintenance: e.target.value,
                        })
                      }
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    {editingMachine ? "Update" : "Add"} Machine
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search equipment by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMachines.map((machine) => (
            <Card
              key={machine.id}
              className="shadow-card border-border hover:shadow-glow transition-shadow"
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-foreground">
                  <span>{machine.name}</span>
                  {machine.is_operational ? (
                    <CheckCircle className="h-5 w-5 text-primary" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-destructive" />
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <span className="text-sm font-medium text-muted-foreground">
                      Status:
                    </span>
                    <p className="text-foreground">
                      {machine.is_operational ? "Operational" : "Under Maintenance"}
                    </p>
                  </div>
                  {machine.condition && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">
                        Condition:
                      </span>
                      <p className="text-foreground">{machine.condition}</p>
                    </div>
                  )}
                  {machine.last_maintenance && (
                    <div>
                      <span className="text-sm font-medium text-muted-foreground">
                        Last Maintenance:
                      </span>
                      <p className="text-foreground">
                        {new Date(machine.last_maintenance).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  {isAdmin && (
                    <div className="flex gap-2 mt-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDialog(machine)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(machine.id)}
                      >
                        <Trash className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredMachines.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No equipment found matching your search.
            </p>
          </div>
        )}
      </div>
    </main>
  );

  if (isAdmin) {
    return (
      <div className="flex min-h-screen bg-background">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          {content}
          <Footer />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <MemberNavbar />
      {content}
      <Footer />
    </div>
  );
};

export default Machines;
