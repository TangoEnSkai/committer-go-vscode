import { GitApi, Repository } from './git';

/**
 * Reports commit messages once they stop changing.
 *
 * The git extension exposes the input box value but no change event, so the
 * value is sampled. A message is reported when two samples in a row agree,
 * which also debounces typing.
 */
export class InputWatcher {
    private sampled: string | undefined;
    private reported: string | undefined;

    constructor(
        private readonly git: GitApi,
        private readonly onMessage: (message: string, repository: Repository) => void
    ) {}

    sample(): void {
        const repository = this.git.repositories.find(r => r.ui.selected) ?? this.git.repositories[0];
        if (!repository) {
            return;
        }

        const message = repository.inputBox.value;
        const key = `${repository.rootUri.fsPath}\0${message}`;
        const settled = key === this.sampled;
        this.sampled = key;

        if (settled && key !== this.reported) {
            this.reported = key;
            this.onMessage(message, repository);
        }
    }

    /** Reports the current message again, for example after a settings change. */
    reset(): void {
        this.reported = undefined;
    }
}
