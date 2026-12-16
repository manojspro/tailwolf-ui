import type { AiPromptCommand, AiPromptThemeConfig } from "./types.js";

export function SlashCommandMenu({
	id,
	commands,
	activeIndex,
	theme,
	className,
	onHover,
	onSelect,
}: {
	readonly id: string;
	readonly commands: readonly AiPromptCommand[];
	readonly activeIndex: number;
	readonly theme: AiPromptThemeConfig;
	readonly className: string | undefined;
	readonly onHover: (index: number) => void;
	readonly onSelect: (command: AiPromptCommand) => void;
}) {
	if (commands.length === 0) {
		return null;
	}

	const menuClass = className
		? `${theme.slashMenu} ${className}`
		: theme.slashMenu;

	return (
		<div
			aria-label="Slash commands"
			className={menuClass}
			id={id}
			role="listbox"
		>
			{commands.map((cmd, index) => {
				const isActive = index === activeIndex;
				return (
					<button
						aria-selected={isActive}
						className={isActive ? theme.slashItemActive : theme.slashItem}
						id={`${id}-opt-${cmd.id}`}
						key={cmd.id}
						onClick={() => onSelect(cmd)}
						onMouseDown={(e) => {
							e.preventDefault();
						}}
						onMouseEnter={() => onHover(index)}
						role="option"
						tabIndex={-1}
						type="button"
					>
						<span className="min-w-0 truncate">
							<span className="font-mono font-semibold">/{cmd.name}</span>
							{cmd.description !== undefined ? (
								<span className="ml-2 opacity-70">{cmd.description}</span>
							) : null}
						</span>
						{cmd.badge !== undefined ? (
							<span className={theme.slashBadge}>{cmd.badge}</span>
						) : null}
					</button>
				);
			})}
		</div>
	);
}
