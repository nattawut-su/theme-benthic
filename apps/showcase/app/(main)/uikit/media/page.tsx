'use client';

import React, { useEffect, useState } from 'react';
import {
  ActionIcon,
  AspectRatio,
  Badge,
  Card,
  Group,
  Image,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PhotoService } from '@/demo/service/PhotoService';
import { ProductService } from '@/demo/service/ProductService';
import type { Demo } from '@/types/demo';

export default function MediaDemoPage() {
  const [products, setProducts] = useState<Demo.Product[]>([]);
  const [photos, setPhotos] = useState<Demo.Photo[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    void ProductService.getProductsSmall().then((data) => setProducts(data.slice(0, 6)));
    void PhotoService.getImages().then((data) => setPhotos(data.slice(0, 6)));
  }, []);

  const currentPhoto = photos[activeSlide];

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Media &amp; Galleries</Title>
        <Text size="sm" c="dimmed">
          Responsive product carousel cards, photo gallery viewer, and Mantine Image / AspectRatio
        </Text>
      </div>

      <Card padding="lg" radius="md">
        <Title order={5} mb="md">
          Product Showcase Cards
        </Title>
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
          {products.map((product) => (
            <Card key={product.id ?? product.name} padding="md" radius="md">
              <Card.Section>
                <AspectRatio ratio={16 / 10}>
                  <Image src={`/demo/images/product/${product.image}`} alt={product.name} />
                </AspectRatio>
              </Card.Section>
              <Group justify="space-between" mt="md" mb="xs">
                <Text fw={600} size="sm">
                  {product.name}
                </Text>
                <Badge size="xs" variant="light">
                  {product.inventoryStatus}
                </Badge>
              </Group>
              <Text fw={700} size="md">
                ${product.price}
              </Text>
            </Card>
          ))}
        </SimpleGrid>
      </Card>

      <Card padding="lg" radius="md">
        <Group justify="space-between" mb="md">
          <Title order={5}>Interactive Photo Gallery</Title>
          <Group gap="xs">
            <ActionIcon
              variant="default"
              aria-label="Previous photo"
              onClick={() => setActiveSlide((prev) => (photos.length ? (prev - 1 + photos.length) % photos.length : 0))}
            >
              <ChevronLeft size={16} />
            </ActionIcon>
            <ActionIcon
              variant="default"
              aria-label="Next photo"
              onClick={() => setActiveSlide((prev) => (photos.length ? (prev + 1) % photos.length : 0))}
            >
              <ChevronRight size={16} />
            </ActionIcon>
          </Group>
        </Group>

        {currentPhoto && (
          <Stack gap="md">
            <AspectRatio ratio={16 / 7} mah={380}>
              <Image
                src={`/${(currentPhoto.itemImageSrc ?? '').replace(/^\/+/, '')}`}
                alt={currentPhoto.alt}
                radius="md"
              />
            </AspectRatio>
            <SimpleGrid cols={{ base: 3, sm: 6 }} spacing="xs">
              {photos.map((photo, idx) => (
                <button
                  key={photo.itemImageSrc}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className="cursor-pointer overflow-hidden rounded-md border-2 p-0 transition-opacity"
                  style={{
                    borderColor:
                      idx === activeSlide
                        ? 'var(--mantine-primary-color-filled)'
                        : 'var(--mantine-color-default-border)',
                    opacity: idx === activeSlide ? 1 : 0.7,
                  }}
                >
                  <img
                    src={`/${(photo.thumbnailImageSrc ?? '').replace(/^\/+/, '')}`}
                    alt={photo.alt}
                    className="h-16 w-full object-cover"
                  />
                </button>
              ))}
            </SimpleGrid>
          </Stack>
        )}
      </Card>
    </Stack>
  );
}
