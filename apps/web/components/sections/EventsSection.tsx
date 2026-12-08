import type { PageBuilderSectionProps } from "@/sanity/queries/pageBuilder";
import { getHeading } from "../../lib/heading";
import { runQuery, tags } from "../../sanity/groqd";
import { combinedEventsQuery } from "../../sanity/queries/events";
import { Container } from "../ui/container";
import { EventTabs } from "../Events/event-tabs";
import Typography from "../ui/typography";
import { Link } from "../ui/link";
import { ChevronRight } from "lucide-react";

const EventsSection = async ({ data, index, locale }: PageBuilderSectionProps<"eventsSection">) => {
  const eventQuery = runQuery(combinedEventsQuery, {
    parameters: {
      locale,
      limit: 2,
      divisionSlug: data.division ? [data.division] : null,
    },
    tags: tags.event(),
  });
  return (
    <Container className="flex flex-col items-center gap-8" background="slate" contentWidth="xl">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-8 px-8 desktop:px-0">
        <Typography variant="h2" as={getHeading(index)}>
          {data.heading}
        </Typography>
        <EventTabs query={eventQuery} locale={locale} />
        {data.link?.href && (
          <Link variant="text" link={data.link} iconRight={<ChevronRight />} className="self-end" />
        )}
      </div>
    </Container>
  );
};

export default EventsSection;
