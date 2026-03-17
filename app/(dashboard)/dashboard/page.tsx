"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CloudConnectionCard } from "@/components/CloudConnectionCard";
import { getEnvironments, getInfrastructure, getCostSummary } from "@/lib/api";
import { InfrastructureResource, CostSummary } from "@/types";

export default function DashboardPage() {
  const [environments, setEnvironments] = useState<any[]>([]);
  const [infrastructure, setInfrastructure] = useState<InfrastructureResource[]>([]);
  const [costs, setCosts] = useState<CostSummary[]>([]);
  const [isLoadingEnv, setIsLoadingEnv] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);

  const fetchEnvironments = async () => {
    try {
      setIsLoadingEnv(true);
      const data = await getEnvironments();
      const envList = Array.isArray(data) ? data : data.data || [];
      setEnvironments(envList);
      
      if (envList.length > 0) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error("Failed to fetch environments:", err);
      setEnvironments([]);
    } finally {
      setIsLoadingEnv(false);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setIsLoadingData(true);
      const [infraData, costData] = await Promise.all([
        getInfrastructure(),
        getCostSummary()
      ]);
      
      setInfrastructure(Array.isArray(infraData) ? infraData : infraData.data || []);
      setCosts(Array.isArray(costData) ? costData : costData.data || []);
    } catch (err) {
      console.error("Failed to fetch dashboard metrics:", err);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    fetchEnvironments();
  }, []);

  if (isLoadingEnv) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500 animate-pulse">Checking environment connections...</p>
      </div>
    );
  }

  // If no environments exist, intercept the user and force them to connect one.
  if (environments.length === 0) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">Welcome to CMP</h2>
          <p className="mt-4 text-lg text-gray-500">
            Let's get started by connecting your first cloud environment to enable infrastructure tracking.
          </p>
        </div>
        <CloudConnectionCard onSuccess={fetchEnvironments} />
      </div>
    );
  }

  // Render the standard dashboard once an environment exists
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center space-y-4 sm:space-y-0">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <div className="text-sm font-medium bg-blue-50 text-blue-700 px-4 py-2 rounded-full border border-blue-200">
          Connected Environments: {environments.length}
        </div>
      </div>

      {isLoadingData ? (
        <div className="flex justify-center py-12">
          <p className="text-gray-500 animate-pulse">Loading latest telemetry...</p>
        </div>
      ) : (
        <>
          {/* Top Section: FinOps Cards */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Cost Summary</h2>
            {costs.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {costs.map((cost, idx) => (
                  <Card key={idx} className="shadow-sm border border-gray-100">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium text-gray-500 capitalize">{cost.service_category}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {cost.currency === "USD" ? "$" : cost.currency}
                        {parseFloat(cost.total_amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="p-6 bg-gray-50 border border-dashed rounded-lg text-center text-gray-500">
                No cost metrics gathered yet. Check back after your FinOps engine completes a billing cycle.
              </div>
            )}
          </div>

          {/* Bottom Section: Inventory Table */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Infrastructure Inventory</h2>
            <div className="rounded-md border shadow-sm bg-white overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="w-[300px]">Resource ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {infrastructure.length > 0 ? (
                    infrastructure.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-mono text-sm break-all">{item.provider_resource_id}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-800">
                            {formatResourceType(item.resource_type)}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {item.attributes?.region || item.attributes?.location || "Global"}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize ${
                            defaultStatusColor(item.status)
                          }`}>
                            {item.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="h-24 text-center text-gray-500">
                        No infrastructure discovered yet. Resources will appear here once the auditing service completes a scan.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function defaultStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "running":
    case "active":
    case "available":
      return "bg-green-100 text-green-800";
    case "stopped":
    case "terminating":
    case "deleted":
      return "bg-red-100 text-red-800";
    case "pending":
    case "creating":
      return "bg-yellow-100 text-yellow-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

function formatResourceType(typeStr: string) {
  if (!typeStr) return "Unknown";
  
  const parts = typeStr.split(":");
  
  // E.g., aws:ec2:instance, aws:ec2:subnet, aws:s3:bucket
  if (parts.length >= 3) {
    const service = parts[1].toUpperCase();
    
    // Capitalize and format the specific resource type (e.g., db_instance -> Db Instance)
    let specificType = parts[2]
      .split("_")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
      
    // Handle some common acronyms correctly
    if (specificType.toLowerCase() === "vpc") specificType = "VPC";
    
    // Contextual formatting
    if (specificType.toLowerCase() === "instance") return `${service} Instance`;
    if (service === "S3" && specificType === "Bucket") return "S3 Bucket";
    
    return specificType; // E.g., "Subnet", "VPC", "Security Group"
  }
  
  // Fallback for 2-part strings (e.g., aws:iam)
  if (parts.length === 2) {
    return parts[1].toUpperCase();
  }
  
  return typeStr;
}
