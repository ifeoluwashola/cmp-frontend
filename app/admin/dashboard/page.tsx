"use client";

import { useEffect, useState } from "react";
import { getGlobalOrganizations, OrganizationSummary } from "@/lib/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building, Users, Server, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AdminDashboardPage() {
  const [organizations, setOrganizations] = useState<OrganizationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchOrganizations = async () => {
      try {
        const data = await getGlobalOrganizations();
        setOrganizations(data);
      } catch (err: any) {
        setError(err.message || "Failed to fetch organizations");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrganizations();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500 animate-pulse">Loading organizations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">Client Organizations</h2>
        <Badge variant="secondary" className="px-3 py-1">
          {organizations.length} Total
        </Badge>
      </div>

      <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50">
            <TableRow>
              <TableHead>Organization Name</TableHead>
              <TableHead>Tier</TableHead>
              <TableHead className="text-center">Users</TableHead>
              <TableHead className="text-center">Environments</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {organizations.map((org) => (
              <TableRow key={org.id} className={org.is_platform_owner ? "bg-blue-50/30" : ""}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-gray-400" />
                    {org.name}
                    {org.is_platform_owner && (
                      <Badge variant="default" className="ml-2 bg-blue-600 hover:bg-blue-700 text-[10px] px-1.5 py-0">Platform Owner</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="capitalize text-sm text-gray-600">{org.tier}</span>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-1.5 text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>{org.user_count}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <div className="flex items-center justify-center gap-1.5 text-gray-600">
                    <Server className="w-4 h-4" />
                    <span>{org.environment_count}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => router.push(`/admin/organizations/${org.id}`)}
                  >
                    Manage
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {organizations.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-gray-500">
                  No organizations found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
