import { dark } from "@clerk/themes";

const colors = {
  base: "#0b0e14",
  sidebar: "#0f131a",
  active: "#1c2333",
  brand: "#6366f1",
  textPrimary: "#f0f4f9",
  textSecondary: "#9ca3af",
  border: "rgb(255 255 255 / 10%)",
  inputBorder: "rgb(255 255 255 / 15%)",
} as const;

export const clerkAppearance = {
  baseTheme: dark,
  variables: {
    colorBackground: colors.sidebar,
    colorForeground: colors.textPrimary,
    colorMutedForeground: colors.textSecondary,
    colorMuted: colors.active,
    colorPrimary: colors.brand,
    colorPrimaryForeground: colors.textPrimary,
    colorNeutral: colors.textPrimary,
    colorInput: colors.active,
    colorInputForeground: colors.textPrimary,
    colorDanger: "#f87171",
    colorSuccess: "#34d399",
    colorWarning: "#fbbf24",
    borderRadius: "0.75rem",
    colorText: colors.textPrimary,
    colorTextSecondary: colors.textSecondary,
    colorInputBackground: colors.active,
    colorInputText: colors.textPrimary,
  },
  elements: {
    rootBox: {
      width: "100%",
      display: "flex",
      justifyContent: "center",
    },
    cardBox: {
      width: "100%",
      maxWidth: "25rem",
    },
    card: {
      backgroundColor: colors.sidebar,
      border: `1px solid ${colors.border}`,
      boxShadow: "none",
      width: "100%",
    },
    modalBackdrop: {
      backgroundColor: "rgb(11 14 20 / 80%)",
    },
    modalContent: {
      backgroundColor: colors.sidebar,
      border: `1px solid ${colors.border}`,
      color: colors.textPrimary,
    },
    modalCloseButton: {
      color: colors.textPrimary,
    },
    header: {
      backgroundColor: colors.sidebar,
    },
    headerTitle: {
      color: colors.textPrimary,
    },
    headerSubtitle: {
      color: colors.textSecondary,
    },
    main: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
    },
    page: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
    },
    pageScrollBox: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
    },
    scrollBox: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
    },
    navbar: {
      backgroundColor: colors.sidebar,
      color: colors.textPrimary,
    },
    navbarButtons: {
      backgroundColor: colors.sidebar,
    },
    navbarButton: {
      color: colors.textSecondary,
    },
    navbarButton__active: {
      backgroundColor: colors.active,
      color: colors.textPrimary,
    },
    navbarButtonText: {
      color: "inherit",
    },
    navbarButtonIcon: {
      color: "inherit",
    },
    profilePage: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
    },
    profileSection: {
      borderColor: colors.border,
    },
    profileSectionHeader: {
      color: colors.textPrimary,
    },
    profileSectionTitleText: {
      color: colors.textPrimary,
    },
    profileSectionSubtitleText: {
      color: colors.textSecondary,
    },
    profileSectionContent: {
      color: colors.textPrimary,
    },
    profileSectionItem: {
      color: colors.textPrimary,
    },
    profileSectionPrimaryButton: {
      color: colors.brand,
    },
    avatarBox: {
      backgroundColor: colors.active,
    },
    socialButtonsBlockButton: {
      backgroundColor: colors.active,
      border: `1px solid ${colors.border}`,
      color: colors.textPrimary,
    },
    socialButtonsBlockButtonText: {
      color: colors.textPrimary,
      fontWeight: "500",
    },
    socialButtonsProviderIcon: {
      filter: "brightness(0) invert(1)",
    },
    dividerLine: {
      backgroundColor: colors.border,
    },
    dividerText: {
      color: colors.textSecondary,
    },
    formFieldLabel: {
      color: colors.textPrimary,
    },
    formFieldInput: {
      backgroundColor: colors.active,
      color: colors.textPrimary,
      borderColor: colors.inputBorder,
    },
    formFieldInputShowPasswordButton: {
      color: colors.textSecondary,
    },
    formButtonPrimary: {
      backgroundColor: colors.brand,
      color: colors.textPrimary,
    },
    footerActionText: {
      color: colors.textSecondary,
    },
    footerActionLink: {
      color: colors.brand,
      fontWeight: "500",
    },
    footer: {
      backgroundColor: colors.sidebar,
      color: colors.textSecondary,
    },
    footerPages: {
      color: colors.textSecondary,
    },
    identityPreviewText: {
      color: colors.textPrimary,
    },
    identityPreviewEditButton: {
      color: colors.brand,
    },
    formResendCodeLink: {
      color: colors.brand,
    },
    alertText: {
      color: colors.textPrimary,
    },
    otpCodeFieldInput: {
      backgroundColor: colors.active,
      color: colors.textPrimary,
      borderColor: colors.inputBorder,
    },
    navbarMobileMenuButton: {
      color: colors.textPrimary,
    },
    navbarMobileMenuButtonIcon: {
      color: colors.textPrimary,
    },
    userButtonPopoverCard: {
      backgroundColor: colors.sidebar,
      border: `1px solid ${colors.border}`,
    },
    userButtonPopoverMain: {
      backgroundColor: colors.sidebar,
    },
    userButtonPopoverActions: {
      backgroundColor: colors.sidebar,
    },
    userButtonPopoverActionButton: {
      color: colors.textPrimary,
    },
    userButtonPopoverActionButtonIcon: {
      color: colors.textPrimary,
    },
    userButtonPopoverActionButtonIconBox: {
      color: colors.textPrimary,
    },
    userPreviewMainIdentifier: {
      color: colors.textPrimary,
    },
    userPreviewSecondaryIdentifier: {
      color: colors.textSecondary,
    },
    userButtonPopoverFooter: {
      backgroundColor: colors.sidebar,
    },
    menuItem: {
      color: colors.textPrimary,
    },
    menuList: {
      backgroundColor: colors.sidebar,
    },
    badge: {
      color: colors.textPrimary,
    },
  },
};

export const userButtonAppearance = {
  ...clerkAppearance,
  elements: {
    ...clerkAppearance.elements,
    avatarBox: "h-8 w-8",
  },
};

export const userProfileAppearance = {
  ...clerkAppearance,
  elements: {
    ...clerkAppearance.elements,
    rootBox: {
      width: "100%",
      maxWidth: "56rem",
    },
    cardBox: {
      width: "100%",
      maxWidth: "56rem",
    },
    card: {
      backgroundColor: colors.sidebar,
      border: `1px solid ${colors.border}`,
      boxShadow: "none",
      width: "100%",
      maxWidth: "56rem",
    },
    modalContent: {
      backgroundColor: colors.sidebar,
      border: `1px solid ${colors.border}`,
      color: colors.textPrimary,
      width: "100%",
      maxWidth: "56rem",
    },
    profilePage: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
      width: "100%",
    },
    pageScrollBox: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
    },
    profileSectionContent: {
      color: colors.textPrimary,
      width: "100%",
    },
    profileSectionTitleText: {
      color: colors.textPrimary,
      backgroundColor: "transparent",
    },
    profileSectionHeader: {
      color: colors.textPrimary,
      backgroundColor: "transparent",
    },
  },
};

export const organizationSwitcherAppearance = {
  ...clerkAppearance,
  elements: {
    ...clerkAppearance.elements,
    organizationSwitcherPopoverActionButton__createOrganization: {
      display: "none",
    },
  },
};

export const organizationProfileAppearance = {
  ...clerkAppearance,
  elements: {
    ...clerkAppearance.elements,
    rootBox: {
      width: "100%",
      maxWidth: "56rem",
    },
    cardBox: {
      width: "100%",
      maxWidth: "56rem",
    },
    card: {
      backgroundColor: colors.sidebar,
      border: `1px solid ${colors.border}`,
      boxShadow: "none",
      width: "100%",
      maxWidth: "56rem",
    },
    modalContent: {
      backgroundColor: colors.sidebar,
      border: `1px solid ${colors.border}`,
      color: colors.textPrimary,
      width: "100%",
      maxWidth: "56rem",
    },
    page: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
      width: "100%",
    },
    pageScrollBox: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
      width: "100%",
    },
    scrollBox: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
      width: "100%",
    },
    profilePage: {
      backgroundColor: colors.base,
      color: colors.textPrimary,
      width: "100%",
    },
    profileSectionContent: {
      color: colors.textPrimary,
      width: "100%",
    },
    profileSectionTitleText: {
      color: colors.textPrimary,
      backgroundColor: "transparent",
    },
    profileSectionHeader: {
      color: colors.textPrimary,
      backgroundColor: "transparent",
    },
  },
};
