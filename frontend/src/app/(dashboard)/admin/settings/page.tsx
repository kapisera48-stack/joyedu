'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, Shield } from 'lucide-react';

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2">
        <Settings className="h-8 w-8 text-primary" />
        Admin Settings
      </h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Platform Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border">
              <h3 className="font-medium mb-1">Platform Name</h3>
              <p className="text-sm text-muted-foreground">JoyEdu</p>
            </div>
            <div className="p-4 rounded-lg border">
              <h3 className="font-medium mb-1">Platform Fee</h3>
              <p className="text-sm text-muted-foreground">15%</p>
            </div>
            <div className="p-4 rounded-lg border">
              <h3 className="font-medium mb-1">Max Upload Size</h3>
              <p className="text-sm text-muted-foreground">500 MB</p>
            </div>
            <div className="p-4 rounded-lg border">
              <h3 className="font-medium mb-1">Email Provider</h3>
              <p className="text-sm text-muted-foreground">SMTP</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
