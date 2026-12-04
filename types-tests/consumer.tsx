import { Button, Card, CardContent, Select } from "tinyui";

const action = (
  <Button variant="primary" disabled={false}>
    Save
  </Button>
);
const panel = (
  <Card className="w-full">
    <CardContent>Native JSX composition</CardContent>
  </Card>
);

const country = (
  <Select
    className="w-72"
    name="country"
    placeholder="Choose a country"
    defaultValue="ar"
  >
    <Select.Trigger className="h-12 rounded-xl">
      <Select.Value className="font-medium" />
      <Select.Icon
        icon={
          <svg viewBox="0 0 24 24">
            <path d="M5 12h14" />
          </svg>
        }
      />
    </Select.Trigger>
    <Select.Options className="max-h-48 p-2">
      <Select.Option value="ar" className="px-4">
        Argentina
      </Select.Option>
      <Select.Option value="uy">Uruguay</Select.Option>
      <Select.Option value="br" disabled>
        Brasil
      </Select.Option>
    </Select.Options>
  </Select>
);

void action;
void panel;
void country;
