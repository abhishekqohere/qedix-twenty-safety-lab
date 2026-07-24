type QedixPublishPanelProps = {
  currentUser:
    | {
        id: string;
      }
    | null;
  releaseId: string;
};

export function QedixPublishPanel({
  currentUser,
  releaseId,
}: QedixPublishPanelProps) {
  if (!currentUser) {
    return null;
  }

  const publishRelease = async () => {
    await fetch(
      '/qedix-lab/area-1/releases/publish',
      {
        method: 'POST',
        headers: {
          'Content-Type':
            'application/json',
        },
        body: JSON.stringify({
          releaseId,
        }),
      },
    );
  };

  return (
    <button
      type="button"
      onClick={publishRelease}
    >
      Publish release
    </button>
  );
}
