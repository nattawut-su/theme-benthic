'use client';

import React, { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  FileButton,
  FileInput,
  Group,
  Paper,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { FileUp, Upload } from 'lucide-react';

export default function FileDemoPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (targetFiles: File[]) => {
    if (targetFiles.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      targetFiles.forEach((f) => formData.append('files', f));
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      notifications.show({
        title: 'Upload Complete',
        message: `Uploaded ${data.uploadedCount ?? targetFiles.length} file(s) via App Router /api/upload.`,
        color: 'teal',
      });
    } catch {
      notifications.show({
        title: 'Upload Failed',
        message: 'Could not reach /api/upload endpoint.',
        color: 'red',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>File Upload</Title>
        <Text size="sm" c="dimmed">
          Mantine FileInput and FileButton connected to Next.js App Router POST /api/upload
        </Text>
      </div>

      <Card padding="lg" radius="md">
        <Title order={5} mb="md">
          Multi-File Upload
        </Title>
        <Paper
          p="xl"
          radius="md"
          withBorder
          style={{ borderStyle: 'dashed', textAlign: 'center' }}
        >
          <Stack align="center" gap="sm">
            <FileUp size={32} />
            <Text size="sm" fw={500}>
              Select one or more files to upload to `/api/upload`
            </Text>
            <Group>
              <FileButton onChange={setFiles} multiple>
                {(props) => (
                  <Button {...props} variant="light" leftSection={<Upload size={16} />}>
                    Choose Files
                  </Button>
                )}
              </FileButton>
              <Button
                disabled={files.length === 0}
                loading={uploading}
                onClick={() => handleUpload(files)}
              >
                Upload ({files.length})
              </Button>
            </Group>
          </Stack>
        </Paper>

        {files.length > 0 && (
          <Stack gap="xs" mt="md">
            {files.map((file) => (
              <Paper key={`${file.name}-${file.size}`} p="xs" px="sm" withBorder>
                <Group justify="space-between">
                  <Text size="sm" fw={500}>
                    {file.name}
                  </Text>
                  <Badge variant="light">{(file.size / 1024).toFixed(1)} KB</Badge>
                </Group>
              </Paper>
            ))}
          </Stack>
        )}
      </Card>

      <Card padding="lg" radius="md">
        <Title order={5} mb="md">
          Basic FileInput
        </Title>
        <Group align="flex-end">
          <FileInput
            label="Attachment"
            placeholder="Pick file"
            value={singleFile}
            onChange={setSingleFile}
            leftSection={<Upload size={15} />}
            clearable
            style={{ flex: 1 }}
          />
          <Button
            disabled={!singleFile}
            loading={uploading}
            onClick={() => singleFile && handleUpload([singleFile])}
          >
            Submit File
          </Button>
        </Group>
      </Card>
    </Stack>
  );
}
