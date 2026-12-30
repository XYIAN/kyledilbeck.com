variable "environment" {
  type        = string
  description = "Where this runs"

  validation {
    condition     = contains(["test", "live"], var.environment)
    error_message = "Choose test or live."
  }
}
