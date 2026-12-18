
import * as reviewService from "../services/review.service.js";

export const createReviewController = async (req, res, next) => {
  try {
    const review = await reviewService.createReview(
      req.validatedData,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: "Review submitted successfully.",
      data: review,
    });
  } catch (error) {
    next(error);
  }
};

export const getPackageReviewsController = async (
  req,
  res,
  next
) => {
  try {
    const reviews = await reviewService.getPackageReviews(
      req.params.packageId
    );

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerReviewsController = async (
  req,
  res,
  next
) => {
  try {
    const reviews = await reviewService.getCustomerReviews(
      req.user.id
    );

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};
