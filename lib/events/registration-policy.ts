type RegistrationEvent = {
  status: string;
  registrationOpen: boolean;
  startDate: Date;
};

export function isEventRegistrationAvailable(
  event: RegistrationEvent,
  now: Date = new Date(),
  featureEnabled = true,
) {
  return (
    featureEnabled &&
    event.status === "published" &&
    event.registrationOpen &&
    event.startDate.getTime() > now.getTime()
  );
}
