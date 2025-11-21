import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash, AlertTriangle } from "lucide-react";
import AdminSidebar from "@/components/AdminSidebar";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const Inventory = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    item_name: "",
    category: "",
    count: 0,
    restock_level: 10,
  });

  useEffect(() => {
    checkAuth();
    loadInventory();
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

  const loadInventory = async () => {
    const { data } = await supabase
      .from("inventory")
      .select("*")
      .order("item_name");
    setInventory(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingItem) {
        const { error } = await supabase
          .from("inventory")
          .update(formData)
          .eq("id", editingItem.id);
        if (error) throw error;
        toast({ title: "Item updated successfully" });
      } else {
        const { error } = await supabase.from("inventory").insert(formData);
        if (error) throw error;
        toast({ title: "Item added successfully" });
      }

      setIsDialogOpen(false);
      setEditingItem(null);
      setFormData({
        item_name: "",
        category: "",
        count: 0,
        restock_level: 10,
      });
      loadInventory();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return;

    try {
      const { error } = await supabase.from("inventory").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Item deleted successfully" });
      loadInventory();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (item: any) => {
    setEditingItem(item);
    setFormData({
      item_name: item.item_name,
      category: item.category,
      count: item.count,
      restock_level: item.restock_level,
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar />

      <div className="flex-1 flex flex-col">
        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-4xl font-bold text-foreground">Inventory Management</h1>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    onClick={() => {
                      setEditingItem(null);
                      setFormData({
                        item_name: "",
                        category: "",
                        count: 0,
                        restock_level: 10,
                      });
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? "Edit Item" : "Add New Item"}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="item_name">Item Name</Label>
                      <Input
                        id="item_name"
                        value={formData.item_name}
                        onChange={(e) =>
                          setFormData({ ...formData, item_name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Input
                        id="category"
                        value={formData.category}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                        placeholder="e.g., Merchandise, Equipment"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="count">Current Count</Label>
                      <Input
                        id="count"
                        type="number"
                        value={formData.count}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            count: parseInt(e.target.value) || 0,
                          })
                        }
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="restock_level">Restock Level</Label>
                      <Input
                        id="restock_level"
                        type="number"
                        value={formData.restock_level}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            restock_level: parseInt(e.target.value) || 10,
                          })
                        }
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      {editingItem ? "Update" : "Add"} Item
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {inventory.map((item) => (
                <Card
                  key={item.id}
                  className={`shadow-card border-border hover:shadow-glow transition-shadow ${
                    item.count <= item.restock_level ? "border-destructive" : ""
                  }`}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between text-foreground">
                      <span>{item.item_name}</span>
                      {item.count <= item.restock_level && (
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">
                          Category:
                        </span>
                        <p className="text-foreground">{item.category}</p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">
                          Current Stock:
                        </span>
                        <p className="text-foreground font-bold text-xl">
                          {item.count}
                        </p>
                      </div>
                      <div>
                        <span className="text-sm font-medium text-muted-foreground">
                          Restock Level:
                        </span>
                        <p className="text-foreground">{item.restock_level}</p>
                      </div>
                      {item.count <= item.restock_level && (
                        <p className="text-destructive text-sm font-medium">
                          ⚠️ Low stock - needs restocking
                        </p>
                      )}
                      <div className="flex gap-2 mt-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditDialog(item)}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {inventory.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  No inventory items found. Add your first item to get started.
                </p>
              </div>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default Inventory;
