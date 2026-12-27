'use client';

import React, { useState } from 'react';
import { Badge, Button, Card, FileButton, FileInput, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { FileUp, Upload } from 'lucide-react';

const localOnly = process.env.NODE_ENV !== 'development';

export default function FileDemoPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (targetFiles: File[]) => {
    if (localOnly || targetFiles.length === 0) return;
    setUploading(true);
    try {
      const formData = new FormData();
      targetFiles.forEach((f) => formData.append('files', f));
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload rejected');
      const data = await res.json();
      notifications.show({
        title: 'Upload Complete',
        message: `Uploaded ${data.uploadedCount ?? targetFiles.length} file(s) via App Router /api/upload.`,
        color: 'teal',
      });
    } catch {
      notifications.show({
        title: 'Upload Failed',
        message: 'Check the file limits and try again.',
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
          {localOnly
            ? 'Local Preview — files stay in your browser.'
            : 'Up to 5 files, 5 MiB each and 10 MiB per request including form data.'}
        </Text>
      </div>

      <Card padding="lg" radius="md">
        <Title order={5} mb="md">
          {localOnly ? 'Multi-File Preview' : 'Multi-File Upload'}
        </Title>
        <Paper p="xl" radius="md" withBorder style={{ borderStyle: 'dashed', textAlign: 'center' }}>
          <Stack align="center" gap="sm">
            <FileUp size={32} />
            <Text size="sm" fw={500}>
              {localOnly ? 'Choose files to view names and sizes.' : 'Select one or more files to upload.'}
            </Text>
            <Group>
              <FileButton onChange={setFiles} multiple>
                {(props) => (
                  <Button {...props} variant="light" leftSection={<Upload size={16} />}>
                    Choose Files
                  </Button>
                )}
              </FileButton>
              {!localOnly && (
                <Button disabled={files.length === 0} loading={uploading} onClick={() => handleUpload(files)}>
                  Upload ({files.length})
                </Button>
              )}
            </Group>
          </Stack>
        </Paper>

        {files.length > 0 && (
          <Stack gap="xs" mt="md">
            {files.map((file, index) => (
              <Paper key={`${index}-${file.name}-${file.size}`} p="xs" px="sm" withBorder>
                <Group justify="space-between">
                  <Text size="sm" fw={500}>
                    {file.name}
                  </Text>
                  <Badge variant="light">{file.size.toLocaleString()} bytes</Badge>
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
          {!localOnly && (
            <Button disabled={!singleFile} loading={uploading} onClick={() => singleFile && handleUpload([singleFile])}>
              Submit File
            </Button>
          )}
        </Group>
        {singleFile && (
          <Text size="sm" mt="xs">
            {singleFile.name} · {singleFile.size.toLocaleString()} bytes
          </Text>
        )}
      </Card>
    </Stack>
  );
}
