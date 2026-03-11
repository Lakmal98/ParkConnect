'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { ParkingSlot, WhitelistedUser } from '@/lib/types';
import { createParkingSlot, updateParkingSlot } from '@/lib/data';
import { useState } from 'react';

const formSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters.'),
  location: z.string().min(3, 'Location is required.'),
  description: z.string().optional(),
  ownerId: z.string().min(1, 'An owner must be selected.'),
});

interface SlotFormProps {
  slot?: ParkingSlot;
  users: WhitelistedUser[];
  onSuccess?: () => void;
}

export function SlotForm({ slot, users, onSuccess }: Readonly<SlotFormProps>) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: slot?.name || '',
      location: slot?.location || '',
      description: slot?.description || '',
      ownerId: slot?.ownerId || '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    try {
      const ownerUser = users.find(u => u.id === values.ownerId);
      const slotData = {
        name: values.name,
        location: values.location,
        description: values.description || '',
        ownerId: values.ownerId,
        ownerName: ownerUser?.email || '',
      };

      if (slot) {
        await updateParkingSlot(slot.id, slotData);
      } else {
        await createParkingSlot(slotData);
      }

      toast({
        title: slot ? 'Slot Updated' : 'Slot Created',
        description: `${values.name} has been successfully saved.`,
      });
      onSuccess?.();
      if (!slot) {
        form.reset();
      }
    } catch (error) {
      console.error('Error saving slot:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save parking slot. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Slot Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Garage Spot #123" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Level P2, Section B" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="e.g., Near the north exit, EV charging available" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="ownerId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Owner</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an owner" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {users.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {(() => {
            if (isSubmitting) return 'Saving...';
            if (slot) return 'Update Slot';
            return 'Create Slot';
          })()}
        </Button>
      </form>
    </Form>
  );
}
