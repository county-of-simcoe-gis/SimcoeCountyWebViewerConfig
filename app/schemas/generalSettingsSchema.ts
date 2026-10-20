import { z } from "zod";

export const generalSettingsSchema = z.object({
  title: z.string().min(1, "Title is required"),
  municipality: z.string().optional(),
  headerLogoImageName: z.union([z.string().min(8).url("Header Logo URL must be a valid URL"), z.string().length(0)]).optional(),
  splashLogoImageName: z.union([z.string().min(8).url("Splash Logo URL must be a valid URL"), z.string().length(0)]).optional(),
  viewerMode: z.enum(["basic", "advanced"]).optional(),
  maxZoom: z.number().min(1).max(28).optional(),
  helpUrl: z.union([z.string().min(8).url("Help URL must be a valid URL"), z.string().length(0)]).optional(),
  feedback_contact: z.union([z.string().min(5).email(), z.string().length(0)]).optional(),
  feedbackUrl: z.union([z.string().min(8).url("Feedback URL must be a valid URL"), z.string().length(0)]).optional(),
  whatsNewUrl: z.union([z.string().min(8).url("What's New URL must be a valid URL"), z.string().length(0)]).optional(),
  termsUrl: z.union([z.string().min(8).url("Terms URL must be a valid URL"), z.string().length(0)]).optional(),
  showHelpButtonInsteadOfFeedback: z.boolean().optional(),
  showWhatsNewPopupOnStartup: z.boolean().optional(),
  showTermsOnStartup: z.boolean().optional(),
  showFeedbackMessageOnStartup: z.boolean().optional(),
  leftClickIdentify: z.boolean().optional(),
  allowIdentifyExport: z.boolean().optional(),
  showFloatingMenuHeader: z.boolean().optional(),
  controls: z
    .object({
      rotate: z.boolean().optional(),
      fullScreen: z.boolean().optional(),
      zoomInOut: z.boolean().optional(),
      currentLocation: z.boolean().optional(),
      followLocation: z.boolean().optional(),
      zoomExtent: z.boolean().optional(),
      scale: z.boolean().optional(),
      scaleLine: z.boolean().optional(),
      basemap: z.boolean().optional(),
      gitHubButton: z.boolean().optional(),
      scaleSelector: z.boolean().optional(),
      showGrid: z.boolean().optional(),
      extentHistory: z.boolean().optional(),
    })
    .optional(),
});
