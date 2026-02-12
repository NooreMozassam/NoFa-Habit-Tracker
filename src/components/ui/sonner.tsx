import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="top-center"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:backdrop-blur-xl group-[.toaster]:bg-card/80 group-[.toaster]:text-foreground group-[.toaster]:border group-[.toaster]:border-primary/30 group-[.toaster]:shadow-[0_0_20px_hsl(142_71%_45%/0.2),0_0_40px_hsl(142_71%_45%/0.1)] group-[.toaster]:rounded-xl",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          success: "group-[.toaster]:!border-primary/40 group-[.toaster]:!shadow-[0_0_25px_hsl(142_71%_45%/0.3),0_0_50px_hsl(142_71%_45%/0.15)]",
          error: "group-[.toaster]:!border-destructive/40 group-[.toaster]:!shadow-[0_0_25px_hsl(0_72%_51%/0.3),0_0_50px_hsl(0_72%_51%/0.15)]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster, toast };
