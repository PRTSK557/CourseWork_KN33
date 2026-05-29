import {
  Badge,
  Box,
  Button,
  Heading,
  HStack,
  Input,
  Spinner,
  Stack,
  Table,
  Text,
} from '@chakra-ui/react';
import { useEffect, useState } from 'react';
import { LuDownload } from 'react-icons/lu';
import { fetchAnalyticsSummary, downloadAnalyticsExport } from '../../api/reportsApi';
import { useRequireRoles } from '../../hooks/useRequireRoles';
import { toaster } from '../ui/toaster';
import type { ReportDto } from '../../types/report';
import { parseApiError } from '../../utils/apiError';

export function AnalyticsPage() {
  const isAllowed = useRequireRoles(['Admin', 'Manager']);

  const [report, setReport] = useState<ReportDto | null>(null);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const loadReport = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAnalyticsSummary(
        from ? new Date(from).toISOString() : undefined,
        to ? new Date(to).toISOString() : undefined
      );
      setReport(data);
    } catch (error) {
      const apiError = parseApiError(error);
      toaster.create({
        title: apiError.title,
        description: apiError.message,
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAllowed) {
      void loadReport();
    }
  }, [isAllowed]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await downloadAnalyticsExport(
        'excel',
        from ? new Date(from).toISOString() : undefined,
        to ? new Date(to).toISOString() : undefined
      );
      toaster.create({ title: 'Report downloaded', type: 'success' });
    } catch (error) {
      const apiError = parseApiError(error);
      toaster.create({
        title: apiError.title,
        description: apiError.message,
        type: 'error',
      });
    } finally {
      setIsExporting(false);
    }
  };

  if (!isAllowed) {
    return null;
  }

  return (
    <Box>
      <Stack direction={{ base: 'column', md: 'row' }} justify="space-between" mb={8} gap={4}>
        <Box>
          <Badge colorPalette="purple" mb={2}>
            Manager & Admin
          </Badge>
          <Heading size="2xl">Analytics Dashboard</Heading>
          <Text color="gray.500">Sales, parts usage, and maintenance insights.</Text>
        </Box>
        <Button
          colorPalette="purple"
          onClick={() => void handleExport()}
          loading={isExporting}
        >
          <LuDownload /> Export to Excel
        </Button>
      </Stack>

      <HStack mb={6} gap={3} flexWrap="wrap">
        <Input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          maxW="200px"
        />
        <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} maxW="200px" />
        <Button colorPalette="blue" onClick={() => void loadReport()} loading={isLoading}>
          Apply Filters
        </Button>
      </HStack>

      {isLoading && !report ? (
        <Spinner size="lg" />
      ) : report ? (
        <Stack gap={10}>
          <ReportTable
            title="Car Sales"
            emptyMessage="No sales recorded"
            headers={[
              'Sale #',
              'Status',
              'Vehicle',
              'Price',
              'Customer',
              'Purchase Date',
            ]}
            rows={
              report.carSales.items.length > 0
                ? report.carSales.items.map((item) => [
                    item.saleNumber,
                    item.status,
                    `${item.carMake} ${item.carModel}`,
                    `$${item.carPrice.toLocaleString()}`,
                    item.customerName,
                    item.purchaseDate
                      ? new Date(item.purchaseDate).toLocaleDateString()
                      : '—',
                  ])
                : []
            }
            footer={`Completed: ${report.carSales.completedSalesCount} · Revenue: $${report.carSales.totalCompletedRevenue.toLocaleString()}`}
          />

          <ReportTable
            title="Car Parts Usage"
            emptyMessage="No parts usage recorded"
            headers={['Part', 'Vehicle', 'Schedules Fulfilled', 'Status', 'Cost']}
            rows={report.carPartsUsage.items.map((item) => [
              `${item.partName} (${item.partNumber})`,
              `${item.carMake} ${item.carModel}`,
              item.schedulesFulfilled,
              item.trackingStatus,
              `$${item.totalCost.toLocaleString()}`,
            ])}
            footer={`Parts: ${report.carPartsUsage.totalPartsCount} · Total cost: $${report.carPartsUsage.totalPartsCost.toLocaleString()}`}
          />

          <ReportTable
            title="Modification Schedules"
            emptyMessage="No schedules in this range"
            headers={[
              'Task',
              'Vehicle',
              'Frequency',
              'Next Due',
              'Status',
              'Components',
              'Cost',
            ]}
            rows={report.modificationSchedules.items.map((item) => [
              item.taskName,
              `${item.carMake} ${item.carModel}`,
              item.frequency,
              new Date(item.nextDueDate).toLocaleDateString(),
              item.isActive ? 'Active' : 'Inactive',
              item.componentsUsed.join(', ') || '—',
              `$${item.componentsTotalCost.toLocaleString()}`,
            ])}
            footer={`Active: ${report.modificationSchedules.activeCount} · Inactive: ${report.modificationSchedules.inactiveCount}`}
          />
        </Stack>
      ) : null}
    </Box>
  );
}

function ReportTable({
  title,
  emptyMessage,
  headers,
  rows,
  footer,
}: {
  title: string;
  emptyMessage: string;
  headers: string[];
  rows: string[][];
  footer: string;
}) {
  return (
    <Box bg="white" borderRadius="xl" borderWidth="1px" overflow="hidden">
      <Box px={5} py={4} borderBottomWidth="1px">
        <Heading size="md">{title}</Heading>
      </Box>
      {rows.length === 0 ? (
        <Box p={8} textAlign="center" color="gray.500">
          {emptyMessage}
        </Box>
      ) : (
        <Table.Root>
          <Table.Header>
            <Table.Row>
              {headers.map((header) => (
                <Table.ColumnHeader key={header}>{header}</Table.ColumnHeader>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {rows.map((row, index) => (
              <Table.Row key={`${title}-${index}`}>
                {row.map((cell, cellIndex) => (
                  <Table.Cell key={`${index}-${cellIndex}`}>{cell}</Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      )}
      <Box px={5} py={3} bg="gray.50" fontSize="sm" fontWeight="medium">
        {footer}
      </Box>
    </Box>
  );
}
