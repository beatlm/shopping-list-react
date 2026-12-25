const Icon = ({ children, className = "w-6 h-6" }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const BackIcon = () => <Icon><path d="M15 5l-7 7 7 7" /></Icon>;
export const PlusIcon = () => <Icon><path d="M12 5v14M5 12h14" /></Icon>;
export const CloseIcon = () => <Icon className="w-5 h-5"><path d="M6 6l12 12M18 6L6 18" /></Icon>;
export const ShareIcon = () => <Icon><path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8" /></Icon>;
export const MoreIcon = () => (
  <Icon>
    <path strokeWidth="3" d="M5 12h.01M12 12h.01M19 12h.01" />
  </Icon>
);
