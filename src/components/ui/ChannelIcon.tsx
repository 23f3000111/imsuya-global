import type { ChannelId } from "@/data/assistants";

/** The channels in their own colours, so they are recognised before they are read. */
const GROUND: Record<ChannelId, string> = {
  whatsapp: "#25D366",
  instagram: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285aeb 90%)",
  messenger: "linear-gradient(200deg, #ff6968 0%, #a334fa 45%, #0695ff 100%)",
  webchat: "#081d38",
  google: "#ffffff",
};

export function ChannelIcon({ id, className = "size-9" }: { id: ChannelId; className?: string }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full ${id === "google" ? "shadow-[inset_0_0_0_1px_rgba(8,29,56,0.14)]" : ""} ${className}`}
      style={{ background: GROUND[id] }}
    >
      <svg viewBox="0 0 24 24" className="size-[68%]">
        {id === "whatsapp" && (
          <>
            <path d="M12 3.6a8.4 8.4 0 0 0-7.2 12.7L3.6 20.4l4.2-1.1A8.4 8.4 0 1 0 12 3.6Z" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinejoin="round" />
            <path d="M9.2 7.9c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.1s.9 2.5 1 2.6c.1.2 1.8 2.9 4.5 3.9 2.2.9 2.7.7 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.3 0-.4.1-.5l.4-.5.3-.5c.1-.2 0-.4 0-.5l-.8-1.9Z" fill="#fff" />
          </>
        )}
        {id === "instagram" && (
          <>
            <rect x="4.5" y="4.5" width="15" height="15" rx="4.4" fill="none" stroke="#fff" strokeWidth="1.9" />
            <circle cx="12" cy="12" r="3.5" fill="none" stroke="#fff" strokeWidth="1.9" />
            <circle cx="16.4" cy="7.6" r="1.1" fill="#fff" />
          </>
        )}
        {id === "messenger" && (
          <>
            <path d="M12 3.4c-4.9 0-8.6 3.6-8.6 8.4 0 2.500 1 4.700 2.700 6.200.1.1.2.3.2.500l.1 1.500c0 .500.500.800 1 .600l1.700-.700c.1-.1.3-.1.500 0 .800.200 1.600.300 2.400.300 4.900 0 8.600-3.600 8.600-8.400S16.900 3.400 12 3.400Z" fill="#fff" />
            <path d="m6.900 14.200 2.500-4c.400-.600 1.200-.800 1.800-.300l2 1.500c.200.1.400.1.600 0l2.700-2c.400-.300.800.200.600.600l-2.500 4c-.400.600-1.200.800-1.800.300l-2-1.500c-.200-.1-.400-.1-.600 0l-2.700 2c-.400.300-.800-.200-.600-.600Z" fill="#8b3dff" />
          </>
        )}
        {id === "webchat" && (
          <>
            <path d="M5.500 5.500h13a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500h-7.200L7 19.600v-3.100H5.500A1.500 1.500 0 0 1 4 15V7a1.500 1.500 0 0 1 1.500-1.500Z" fill="none" stroke="#fff" strokeWidth="1.800" strokeLinejoin="round" />
            <circle cx="8.600" cy="11" r="1.050" fill="#f04e23" />
            <circle cx="12" cy="11" r="1.050" fill="#f04e23" />
            <circle cx="15.400" cy="11" r="1.050" fill="#f04e23" />
          </>
        )}
        {id === "google" && (
          <>
            <path d="M20.200 12.200c0-.600-.1-1.200-.200-1.700H12v3.300h4.600a4 4 0 0 1-1.700 2.600v2.100h2.800c1.600-1.500 2.500-3.700 2.500-6.300Z" fill="#4285F4" />
            <path d="M12 20.500c2.300 0 4.200-.800 5.700-2.100l-2.800-2.100c-.800.500-1.700.800-2.900.800-2.200 0-4.100-1.500-4.800-3.500H4.300v2.200a8.500 8.500 0 0 0 7.700 4.700Z" fill="#34A853" />
            <path d="M7.200 13.600a5.100 5.100 0 0 1 0-3.200V8.200H4.300a8.500 8.500 0 0 0 0 7.600l2.900-2.200Z" fill="#FBBC05" />
            <path d="M12 6.900c1.300 0 2.400.400 3.300 1.300l2.500-2.500A8.500 8.500 0 0 0 4.300 8.200l2.900 2.200c.700-2 2.600-3.500 4.800-3.500Z" fill="#EA4335" />
          </>
        )}
      </svg>
    </span>
  );
}
