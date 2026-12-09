export type DeveloperProfileFormValues = {
  displayName: string;
  professionalTitle: string;
  bio: string;
  skills: string;
  yearsOfExperience: string;
  availability: string;
  portfolioLinks: string;
};

export type DeveloperProfileFormField = keyof DeveloperProfileFormValues;

export type DeveloperProfileFormAction = "save" | "delete";

export type DeveloperProfileFormState = {
  status: "idle" | "error" | "success";
  message: string;
  hasProfile: boolean;
  action: DeveloperProfileFormAction | null;
  fieldErrors?: Partial<Record<DeveloperProfileFormField, string>>;
};

export const emptyDeveloperProfileFormValues: DeveloperProfileFormValues = {
  displayName: "",
  professionalTitle: "",
  bio: "",
  skills: "",
  yearsOfExperience: "",
  availability: "AVAILABLE",
  portfolioLinks: "",
};
