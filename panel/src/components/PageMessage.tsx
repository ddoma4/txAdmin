import GenericSpinner from "./GenericSpinner";

/** What a page shows while it has no data: a spinner, or the reason why there is none */
export default function PageMessage({ error }: { error?: string }) {
    return (
        <div className="flex min-h-64 w-full items-center justify-center p-6 text-center">
            {error
                ? <p className="max-w-xl whitespace-pre-line text-left text-lg text-muted">{error}</p>
                : <GenericSpinner />}
        </div>
    );
}
