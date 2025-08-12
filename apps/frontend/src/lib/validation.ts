export type FormData = {
  title: string;
  description: string;
  price: string;
  imageUrl: string;
  category: string;
};

export type FormErrors = {
  title?: string;
  description?: string;
  price?: string;
  imageUrl?: string;
  category?: string;
};

export const validateListingForm = (formData: FormData): FormErrors => {
  const errors: FormErrors = {};

  // Title validation
  if (!formData.title.trim()) {
    errors.title = "Title is required";
  } else if (formData.title.trim().length < 3) {
    errors.title = "Title must be at least 3 characters";
  }

  // Description validation
  if (!formData.description.trim()) {
    errors.description = "Description is required";
  } else if (formData.description.trim().length < 10) {
    errors.description = "Description must be at least 10 characters";
  }

  // Price validation
  if (!formData.price.trim()) {
    errors.price = "Price is required";
  } else {
    const price = parseFloat(formData.price);
    if (isNaN(price) || price < 1) {
      errors.price = "Price must be at least $1";
    }
  }

  // Category validation
  if (!formData.category) {
    errors.category = "Category is required";
  }

  // Image URL validation
  if (!formData.imageUrl.trim()) {
    errors.imageUrl = "Image URL is required";
  } else if (!/^https?:\/\/.+/.test(formData.imageUrl)) {
    errors.imageUrl = "Please enter a valid URL starting with http:// or https://";
  }

  return errors;
};

export const isFormValid = (errors: FormErrors): boolean => {
  return Object.keys(errors).length === 0;
}; 