
import * as managerService from "../services/manager.service.js";

export const submitManagerApplicationController = async (
  req,
  res,
  next
) => {
  try {
    const application =
      await managerService.submitManagerApplication(
        req.validatedData,
        req.user.id
      );

    res.status(201).json({
      success: true,
      message: "Manager application submitted successfully.",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};

export const getManagerApplicationsController = async (
  req,
  res,
  next
) => {
  try {
    const allowedStatuses = [
      "Pending",
      "Approved",
      "Rejected",
    ];

    const status = req.query.status;

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status.",
      });
    }

    const applications =
      await managerService.getManagerApplications(status);

    res.status(200).json({
      success: true,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};

export const decideManagerApplicationController = async (
  req,
  res,
  next
) => {
  try {
    const result =
      await managerService.decideManagerApplication(
        req.params.id,
        req.validatedData.decision,
        req.validatedData.adminNote,
        req.user.id
      );

    res.status(200).json({
      success: true,
      message: `Manager application ${result.status.toLowerCase()}.`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
