"use client";

import { useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { connectEnvironment } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ExternalLink, Copy, CheckCircle2, ChevronRight } from "lucide-react";

interface Props {
  onSuccess: () => void;
}

export function SetupWizard({ onSuccess }: Props) {
  const { user } = useAuth();
  const [name, setName] = useState("AWS Production");
  const [roleArn, setRoleArn] = useState("");
  const [regions, setRegions] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  // Fallback to empty string if missing
  const externalId = user?.organizationId || "";

  const handleCopy = () => {
    navigator.clipboard.writeText(externalId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLaunch = () => {
    const bucket = process.env.NEXT_PUBLIC_CLOUDFORMATION_BUCKET || "kybern-cmp-templates";
    const platformAccountId = process.env.NEXT_PUBLIC_KYBERN_NEXUS_ACCOUNT_ID || "251478238597";
    const templateURL = `https://s3.amazonaws.com/${bucket}/cmp-auditor.yaml`;
    const stackName = "KybernNexus-Auditor-Integration";
    const awsUrl = `https://console.aws.amazon.com/cloudformation/home?region=us-east-1#/stacks/create/review?templateURL=${templateURL}&stackName=${stackName}&param_ExternalId=${externalId}&param_KybernNexusAccountId=${platformAccountId}`;
    window.open(awsUrl, "_blank");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const parsedRegions = regions.trim()
        ? regions.split(",").map(r => r.trim()).filter(r => r !== "")
        : [];
      await connectEnvironment({
        name,
        provider: "aws",
        auth_type: "iam_cross_account_role",
        role_arn: roleArn.trim(),
        ...(parsedRegions.length > 0 && { regions: parsedRegions })
      });
      onSuccess();
    } catch (err: any) {
      setError(err.message || "Failed to connect environment");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold tracking-tight text-gray-900">Welcome to Kybern Nexus</h2>
        <p className="mt-4 text-lg text-gray-500">
          Let's connect your first AWS account to enable infrastructure auditing and cost tracking.
        </p>
      </div>

      <div className="space-y-6">
        {/* Step 1 & 2 */}
        <Card className="shadow-sm border-blue-100 bg-blue-50/30">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white font-bold">1</div>
              <CardTitle className="text-xl">Deploy CloudFormation Stack</CardTitle>
            </div>
            <CardDescription className="pt-2 text-base text-gray-600">
              We use a secure cross-account IAM role to read your infrastructure state. Click the button below to launch our pre-configured CloudFormation template directly in your AWS console.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white p-4 rounded-md border border-gray-200">
              <p className="text-sm font-semibold text-gray-700 uppercase tracking-wider mb-2">Your Secure External ID</p>
              <div className="flex items-center justify-between bg-gray-50 p-3 rounded border">
                <code className="text-sm font-mono text-gray-900">{externalId}</code>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleCopy}
                  className="flex items-center gap-1 h-8"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                This ID ensures only your organization can assume the created IAM role. The CloudFormation URL will automatically pre-fill this value.
              </p>
            </div>

            <Button onClick={handleLaunch} className="w-full sm:w-auto bg-[#FF9900] hover:bg-[#FF9900]/90 text-black font-semibold shadow-md">
              Launch AWS CloudFormation <ExternalLink className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>

        {/* Step 3 */}
        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-800 text-white font-bold">2</div>
              <CardTitle className="text-xl">Connect Environment</CardTitle>
            </div>
            <CardDescription className="pt-2 text-base">
              Once the CloudFormation stack completes, copy the generated <strong>AuditorRoleArn</strong> from the stack's <strong>Outputs</strong> tab and paste it below.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="envName" className="font-semibold text-base">Environment Name</Label>
                <Input
                  id="envName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. AWS Production"
                  required
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roleArn" className="font-semibold text-base">Auditor Role ARN</Label>
                <Input
                  id="roleArn"
                  value={roleArn}
                  onChange={(e) => setRoleArn(e.target.value)}
                  placeholder="arn:aws:iam::123456789012:role/CMP-AuditorIntegration"
                  required
                  className="h-11 font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="regions" className="font-semibold text-base">Regions to Audit</Label>
                <Input
                  id="regions"
                  value={regions}
                  onChange={(e) => setRegions(e.target.value)}
                  placeholder="e.g. eu-west-1, us-east-1, ap-southeast-1"
                  className="h-11"
                />
                <p className="text-xs text-gray-400">Comma-separated list of AWS regions where your resources reside. Leave blank to audit all regions.</p>
              </div>

              {error && <div className="text-sm text-red-600 bg-red-50 p-3 rounded border border-red-200">{error}</div>}
            </CardContent>
            <CardFooter className="bg-gray-50 py-4 border-t">
              <Button type="submit" size="lg" className="w-full sm:w-auto ml-auto" disabled={isLoading || !roleArn}>
                {isLoading ? "Connecting..." : "Connect Environment"} <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
