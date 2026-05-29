import { useEffect, useState } from "react";
import { 
  Button, 
  Field, 
  Input, 
  Stack, 
  HStack, 
  DialogRoot, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogBody, 
  DialogFooter, 
  DialogActionTrigger, 
  DialogBackdrop,
  Portal 
} from "@chakra-ui/react";
import { useCustomerStore } from "../store/useCustomerStore";
import { type Customer, type CustomerStatus } from "../types/customer";

export const EditCustomerModal = ({ customer, open, onClose }: { customer: Customer, open: boolean, onClose: () => void }) => {
  const { updateCustomer, updateStatus } = useCustomerStore();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<CustomerStatus>("Active");
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", phoneNumber: "", address: "" });

  useEffect(() => {
    if (customer && open) {
      setFormData({ 
        firstName: customer.firstName, 
        lastName: customer.lastName, 
        email: customer.email, 
        phoneNumber: customer.phoneNumber, 
        address: customer.address 
      });
      setStatus(customer.status);
    }
  }, [customer, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateCustomer(customer.id, formData);
      if (status !== customer.status) {
        await updateStatus(customer.id, status);
      }
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogRoot 
      open={open} 
      onOpenChange={onClose} 
      placement="center" 
      motionPreset="slide-in-bottom"
      size="md"
    >
      <Portal>
        <DialogBackdrop />
        <DialogContent 
          position="fixed" 
          top="50%" 
          left="50%" 
          transform="translate(-50%, -50%)"
          margin="0"
        >
          <form onSubmit={handleSubmit}>
            <DialogHeader><DialogTitle>Edit Customer Details</DialogTitle></DialogHeader>
            <DialogBody>
              <Stack gap="4">
                <HStack gap="4">
                  <Field.Root label="First Name"><Input value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} /></Field.Root>
                  <Field.Root label="Last Name"><Input value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} /></Field.Root>
                </HStack>
                <Field.Root label="Email"><Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} /></Field.Root>
                <Field.Root label="Phone"><Input value={formData.phoneNumber} onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})} /></Field.Root>
                <Field.Root label="Address"><Input value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} /></Field.Root>

                <Field.Root label="Status">
                  <select 
                    value={status} 
                    onChange={(e) => setStatus(e.target.value as CustomerStatus)}
                    style={{ 
                      width: '100%', 
                      padding: '8px', 
                      border: '1px solid #E2E8F0', 
                      borderRadius: '6px', 
                      backgroundColor: 'white',
                      fontSize: '14px'
                    }}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Blacklisted">Blacklisted</option>
                  </select>
                </Field.Root>
              </Stack>
            </DialogBody>
            <DialogFooter>
              <DialogActionTrigger asChild><Button variant="outline" mr="3">Cancel</Button></DialogActionTrigger>
              <Button type="submit" colorPalette="blue" loading={loading}>Update Customer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Portal>
    </DialogRoot>
  );
};