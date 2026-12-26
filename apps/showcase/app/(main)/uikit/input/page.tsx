'use client';

import React, { useState } from 'react';
import {
  Autocomplete,
  Card,
  Checkbox,
  Chip,
  ColorInput,
  Grid,
  Group,
  MultiSelect,
  NumberInput,
  PasswordInput,
  Radio,
  RangeSlider,
  Rating,
  SegmentedControl,
  Select,
  Slider,
  Stack,
  Switch,
  TagsInput,
  Text,
  Textarea,
  TextInput,
  Title,
} from '@nack/theme-benthic';
import { Mail, Search, User } from 'lucide-react';

export default function InputDemoPage() {
  const [sliderValue, setSliderValue] = useState(45);
  const [rangeValue, setRangeValue] = useState<[number, number]>([20, 75]);
  const [rating, setRating] = useState(4);
  const [radioValue, setRadioValue] = useState('chicago');
  const [switchValue, setSwitchValue] = useState(true);
  const [color, setColor] = useState('#0e7490');
  const [segment, setSegment] = useState('react');

  return (
    <Stack gap="lg">
      <div>
        <Title order={3}>Input Controls</Title>
        <Text size="sm" c="dimmed">
          Complete Mantine v10 input suite: text, number, password, combobox, sliders, ratings, and toggles
        </Text>
      </div>

      <Grid gap="md">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Text &amp; Icon Inputs
              </Title>
              <Stack gap="sm">
                <TextInput label="Default" placeholder="Default input" />
                <TextInput label="Disabled" placeholder="Disabled input" disabled />
                <TextInput label="With Left Icon" placeholder="Username" leftSection={<User size={16} />} />
                <TextInput
                  label="With Right Icon"
                  placeholder="Search..."
                  rightSection={<Search size={16} />}
                />
                <TextInput
                  label="Email"
                  placeholder="you@benthic.dev"
                  leftSection={<Mail size={16} />}
                  description="We never share your email."
                />
                <PasswordInput label="Password" placeholder="Enter secret password" defaultValue="benthic-v10" />
                <NumberInput label="Quantity" defaultValue={12} min={0} max={100} prefix="$" />
                <Textarea label="Notes" placeholder="Your message..." autosize minRows={3} />
              </Stack>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Sliders, Rating &amp; Color
              </Title>
              <Stack gap="md">
                <div>
                  <Group justify="space-between" mb={4}>
                    <Text size="sm" fw={500}>
                      Slider
                    </Text>
                    <Text size="xs" c="dimmed">
                      {sliderValue}%
                    </Text>
                  </Group>
                  <Slider value={sliderValue} onChange={setSliderValue} />
                </div>

                <div>
                  <Group justify="space-between" mb={4}>
                    <Text size="sm" fw={500}>
                      Range Slider
                    </Text>
                    <Text size="xs" c="dimmed">
                      {rangeValue[0]} - {rangeValue[1]}
                    </Text>
                  </Group>
                  <RangeSlider value={rangeValue} onChange={setRangeValue} />
                </div>

                <div>
                  <Text size="sm" fw={500} mb={6}>
                    Rating ({rating} / 5)
                  </Text>
                  <Rating value={rating} onChange={setRating} />
                </div>

                <ColorInput
                  label="Accent Color"
                  value={color}
                  onChange={setColor}
                  swatches={['#0e7490', '#12b886', '#4c6ef5', '#40c057', '#fd7e14', '#e64980']}
                />
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Stack gap="md">
            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Comboboxes (Select, MultiSelect, Autocomplete, Tags)
              </Title>
              <Stack gap="sm">
                <Autocomplete
                  label="Autocomplete"
                  placeholder="Pick a framework"
                  data={['Next.js', 'Mantine v10', 'React 19', 'TypeScript', 'Tailwind CSS v4']}
                />
                <Select
                  label="Single Select"
                  placeholder="Select city"
                  searchable
                  data={['Bangkok', 'Tokyo', 'New York', 'London', 'Paris', 'Istanbul']}
                  defaultValue="Bangkok"
                />
                <MultiSelect
                  label="MultiSelect"
                  placeholder="Pick libraries"
                  data={['@mantine/core', '@mantine/hooks', '@mantine/charts', '@mantine/spotlight', '@mantine/modals']}
                  defaultValue={['@mantine/core', '@mantine/charts']}
                  searchable
                />
                <TagsInput
                  label="Tags Input"
                  placeholder="Press Enter to submit tag"
                  defaultValue={['benthic', 'mantine-v10', 'oklch']}
                />
              </Stack>
            </Card>

            <Card padding="lg" radius="md">
              <Title order={5} mb="md">
                Selection Controls
              </Title>
              <Stack gap="md">
                <Radio.Group value={radioValue} onChange={setRadioValue} label="Radio Group">
                  <Group mt="xs">
                    <Radio value="chicago" label="Chicago" />
                    <Radio value="los-angeles" label="Los Angeles" />
                    <Radio value="new-york" label="New York" />
                  </Group>
                </Radio.Group>

                <div>
                  <Text size="sm" fw={500} mb="xs">
                    Checkboxes
                  </Text>
                  <Group>
                    <Checkbox defaultChecked label="Notifications" />
                    <Checkbox defaultChecked label="Weekly Digest" />
                    <Checkbox label="Beta Features" />
                  </Group>
                </div>

                <Switch
                  checked={switchValue}
                  onChange={(e) => setSwitchValue(e.currentTarget.checked)}
                  label="Enable live telemetry"
                />

                <div>
                  <Text size="sm" fw={500} mb="xs">
                    Segmented Control
                  </Text>
                  <SegmentedControl
                    value={segment}
                    onChange={setSegment}
                    data={[
                      { label: 'React', value: 'react' },
                      { label: 'Next.js', value: 'next' },
                      { label: 'Mantine', value: 'mantine' },
                    ]}
                  />
                </div>

                <div>
                  <Text size="sm" fw={500} mb="xs">
                    Toggle Chips
                  </Text>
                  <Chip.Group multiple defaultValue={['oklch', 'ssr']}>
                    <Group gap="xs">
                      <Chip value="oklch">OKLCH</Chip>
                      <Chip value="ssr">SSR Ready</Chip>
                      <Chip value="a11y">Accessible</Chip>
                    </Group>
                  </Chip.Group>
                </div>
              </Stack>
            </Card>
          </Stack>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
