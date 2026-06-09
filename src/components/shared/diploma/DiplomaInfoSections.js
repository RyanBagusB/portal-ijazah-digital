import Card from "@/components/ui/Card";
import InfoRow from "./InfoRow";

export default function DiplomaInfoSections({ sections }) {
  return (
    <div className="grid gap-6">
      {sections.map((section) => (
        <Card key={section.title} className="h-fit overflow-hidden">
          <Card.Header bordered>
            <div className="flex items-center gap-3">
              {section.icon}

              <div>
                <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
                  {section.title}
                </h2>

                <p className="mt-1 text-sm font-normal leading-relaxed text-typography-secondary sm:text-base">
                  {section.description}
                </p>
              </div>
            </div>
          </Card.Header>

          <Card.Body>
            {section.rows.map((row) => (
              <InfoRow
                key={row.label}
                icon={row.icon}
                label={row.label}
                value={row.value}
                href={row.href}
                external={row.external}
              />
            ))}
          </Card.Body>
        </Card>
      ))}
    </div>
  );
}
