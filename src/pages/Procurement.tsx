import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Package, 
  Users, 
  ShoppingCart, 
  Plus, 
  Search,
  AlertTriangle,
  Star,
  Trophy
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { SupplierDialog } from "@/components/procurement/SupplierDialog";
import { PurchaseOrderDialog } from "@/components/procurement/PurchaseOrderDialog";
import { InventoryDialog } from "@/components/procurement/InventoryDialog";
import { formatSAR } from "@/lib/currency";

type Supplier = {
  id: string;
  company_name: string;
  contact_person: string;
  email: string;
  phone: string | null;
  address: string | null;
  contract_terms: string | null;
  performance_rating: number | null;
};

type PurchaseOrder = {
  id: string;
  po_number: string;
  supplier_id: string;
  order_date: string;
  expected_delivery: string | null;
  total_amount: number;
  status: string;
  notes: string | null;
  suppliers?: Supplier;
};

type Inventory = {
  id: string;
  product_name: string;
  product_code: string;
  category: string;
  quantity: number;
  unit_price: number;
  reorder_level: number;
  supplier_id: string | null;
  description: string | null;
  suppliers?: Supplier | null;
};

const Procurement = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [isSupplierDialogOpen, setIsSupplierDialogOpen] = useState(false);
  const [isPODialogOpen, setIsPODialogOpen] = useState(false);
  const [isInventoryDialogOpen, setIsInventoryDialogOpen] = useState(false);
  
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [selectedInventory, setSelectedInventory] = useState<Inventory | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) {
      fetchSuppliers();
      fetchPurchaseOrders();
      fetchInventory();
    }
  }, [user]);

  const fetchSuppliers = async () => {
    const { data, error } = await supabase
      .from("suppliers")
      .select("*")
      .order("company_name");

    if (error) {
      toast.error("Failed to fetch suppliers");
      console.error(error);
    } else {
      setSuppliers(data || []);
    }
  };

  const fetchPurchaseOrders = async () => {
    const { data, error } = await supabase
      .from("purchase_orders")
      .select(`
        *,
        suppliers:supplier_id (
          id,
          company_name,
          contact_person,
          email,
          phone,
          address,
          contract_terms,
          performance_rating
        )
      `)
      .order("order_date", { ascending: false });

    if (error) {
      toast.error("Failed to fetch purchase orders");
      console.error(error);
    } else {
      setPurchaseOrders(data || []);
    }
  };

  const fetchInventory = async () => {
    const { data, error } = await supabase
      .from("inventory")
      .select(`
        *,
        suppliers:supplier_id (
          id,
          company_name,
          contact_person,
          email,
          phone,
          address,
          contract_terms,
          performance_rating
        )
      `)
      .order("product_name");

    if (error) {
      toast.error("Failed to fetch inventory");
      console.error(error);
    } else {
      setInventory(data || []);
    }
  };

  const handleSupplierSuccess = () => {
    fetchSuppliers();
    setIsSupplierDialogOpen(false);
    setSelectedSupplier(null);
  };

  const handlePOSuccess = () => {
    fetchPurchaseOrders();
    setIsPODialogOpen(false);
    setSelectedPO(null);
  };

  const handleInventorySuccess = () => {
    fetchInventory();
    setIsInventoryDialogOpen(false);
    setSelectedInventory(null);
  };

  const lowStockItems = inventory.filter(item => item.quantity <= item.reorder_level);

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    supplier.contact_person.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPOs = purchaseOrders.filter(po =>
    po.po_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (po.suppliers && po.suppliers.company_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredInventory = inventory.filter(item =>
    item.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.product_code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const getStatusBadge = (status: string) => {
    const variants: { [key: string]: "default" | "secondary" | "destructive" | "outline" } = {
      pending: "secondary",
      approved: "default",
      delivered: "outline",
      cancelled: "destructive",
    };
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Procurement Module</h1>
            <p className="text-muted-foreground">
              Manage suppliers, purchase orders, and inventory
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Suppliers
                </CardTitle>
                <Users className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{suppliers.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active Purchase Orders
                </CardTitle>
                <ShoppingCart className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {purchaseOrders.filter(po => po.status === 'pending' || po.status === 'approved').length}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Low Stock Items
                </CardTitle>
                <AlertTriangle className="h-5 w-5 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{lowStockItems.length}</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="suppliers" className="space-y-4">
            <TabsList>
              <TabsTrigger value="suppliers">
                <Users className="h-4 w-4 mr-2" />
                Suppliers
              </TabsTrigger>
              <TabsTrigger value="purchase-orders">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Purchase Orders
              </TabsTrigger>
              <TabsTrigger value="inventory">
                <Package className="h-4 w-4 mr-2" />
                Inventory
              </TabsTrigger>
            </TabsList>

            <TabsContent value="suppliers">
              <div className="space-y-6">
                {/* Top Suppliers Section */}
                {suppliers.filter(s => s.performance_rating && s.performance_rating >= 4).length > 0 && (
                  <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <Trophy className="h-5 w-5 text-yellow-500" />
                        <CardTitle>Top Suppliers</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {suppliers
                          .filter(s => s.performance_rating && s.performance_rating >= 4)
                          .sort((a, b) => (b.performance_rating || 0) - (a.performance_rating || 0))
                          .slice(0, 6)
                          .map((supplier) => (
                            <div
                              key={supplier.id}
                              className="p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer"
                              onClick={() => {
                                setSelectedSupplier(supplier);
                                setIsSupplierDialogOpen(true);
                              }}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <h4 className="font-semibold text-foreground">{supplier.company_name}</h4>
                                <div className="flex items-center gap-1 bg-yellow-100 dark:bg-yellow-900/30 px-2 py-0.5 rounded">
                                  <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                                  <span className="text-sm font-medium text-yellow-700 dark:text-yellow-400">
                                    {supplier.performance_rating}
                                  </span>
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground">{supplier.contact_person}</p>
                              <p className="text-xs text-muted-foreground mt-1">{supplier.email}</p>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* All Suppliers Table */}
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>All Suppliers</CardTitle>
                      <Button onClick={() => setIsSupplierDialogOpen(true)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Supplier
                      </Button>
                    </div>
                    <div className="relative mt-4">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search suppliers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Company</TableHead>
                          <TableHead>Contact Person</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Rating</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredSuppliers.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center text-muted-foreground">
                              No suppliers found
                            </TableCell>
                          </TableRow>
                        ) : (
                          filteredSuppliers.map((supplier) => (
                            <TableRow
                              key={supplier.id}
                              className="cursor-pointer hover:bg-muted/50"
                              onClick={() => {
                                setSelectedSupplier(supplier);
                                setIsSupplierDialogOpen(true);
                              }}
                            >
                              <TableCell className="font-medium">{supplier.company_name}</TableCell>
                              <TableCell>{supplier.contact_person}</TableCell>
                              <TableCell>{supplier.email}</TableCell>
                              <TableCell>{supplier.phone || "-"}</TableCell>
                              <TableCell>
                                {supplier.performance_rating ? (
                                  <div className="flex items-center gap-1">
                                    <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                    <span>{supplier.performance_rating}/5</span>
                                  </div>
                                ) : "-"}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="purchase-orders">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Purchase Orders</CardTitle>
                    <Button onClick={() => setIsPODialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create PO
                    </Button>
                  </div>
                  <div className="relative mt-4">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search purchase orders..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>PO Number</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Order Date</TableHead>
                        <TableHead>Delivery Date</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPOs.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground">
                            No purchase orders found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredPOs.map((po) => (
                          <TableRow
                            key={po.id}
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => {
                              setSelectedPO(po);
                              setIsPODialogOpen(true);
                            }}
                          >
                            <TableCell className="font-medium">{po.po_number}</TableCell>
                            <TableCell>
                              {po.suppliers ? po.suppliers.company_name : "-"}
                            </TableCell>
                            <TableCell>
                              {new Date(po.order_date).toLocaleDateString()}
                            </TableCell>
                            <TableCell>
                              {po.expected_delivery 
                                ? new Date(po.expected_delivery).toLocaleDateString()
                                : "-"}
                            </TableCell>
                            <TableCell>{formatSAR(Number(po.total_amount))}</TableCell>
                            <TableCell>{getStatusBadge(po.status)}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="inventory">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Inventory</CardTitle>
                    <Button onClick={() => setIsInventoryDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Product
                    </Button>
                  </div>
                  <div className="relative mt-4">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search inventory..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInventory.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center text-muted-foreground">
                            No inventory items found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredInventory.map((item) => (
                          <TableRow
                            key={item.id}
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => {
                              setSelectedInventory(item);
                              setIsInventoryDialogOpen(true);
                            }}
                          >
                            <TableCell className="font-medium">{item.product_name}</TableCell>
                            <TableCell>{item.product_code}</TableCell>
                            <TableCell>{item.category}</TableCell>
                            <TableCell>
                              <span className={item.quantity <= item.reorder_level ? "text-orange-600 font-semibold" : ""}>
                                {item.quantity}
                              </span>
                            </TableCell>
                            <TableCell>{formatSAR(Number(item.unit_price))}</TableCell>
                            <TableCell>
                              {item.suppliers ? item.suppliers.company_name : "-"}
                            </TableCell>
                            <TableCell>
                              {item.quantity <= item.reorder_level ? (
                                <Badge variant="destructive">Low Stock</Badge>
                              ) : (
                                <Badge variant="outline">In Stock</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <SupplierDialog
            open={isSupplierDialogOpen}
            onOpenChange={(open) => {
              setIsSupplierDialogOpen(open);
              if (!open) setSelectedSupplier(null);
            }}
            supplier={selectedSupplier}
            onSuccess={handleSupplierSuccess}
          />

          <PurchaseOrderDialog
            open={isPODialogOpen}
            onOpenChange={(open) => {
              setIsPODialogOpen(open);
              if (!open) setSelectedPO(null);
            }}
            purchaseOrder={selectedPO}
            suppliers={suppliers}
            onSuccess={handlePOSuccess}
          />

          <InventoryDialog
            open={isInventoryDialogOpen}
            onOpenChange={(open) => {
              setIsInventoryDialogOpen(open);
              if (!open) setSelectedInventory(null);
            }}
            inventory={selectedInventory}
            suppliers={suppliers}
            onSuccess={handleInventorySuccess}
          />
        </div>
      </div>
    </div>
  );
};

export default Procurement;