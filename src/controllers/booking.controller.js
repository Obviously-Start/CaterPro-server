
import * as bookingService from "../services/booking.service.js";

export const createBookingController = async (req, res, next) => {
  try {
    const booking = await bookingService.createBooking(
      req.validatedData,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: "Booking submitted successfully.",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerBookingsController = async (
  req,
  res,
  next
) => {
  try {
    const bookings = await bookingService.getCustomerBookings(
      req.user.id
    );

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const getManagerBookingsController = async (
  req,
  res,
  next
) => {
  try {
    const bookings = await bookingService.getManagerBookings(
      req.user.id
    );

    res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelBookingController = async (
  req,
  res,
  next
) => {
  try {
    const cancelled = await bookingService.cancelBooking(
      req.params.id,
      req.user.id
    );

    if (!cancelled) {
      return res.status(400).json({
        success: false,
        message: "Booking not found or cannot be cancelled.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully.",
    });
  } catch (error) {
    next(error);
  }
};

export const decideBookingController = async (
  req,
  res,
  next
) => {
  try {
    const updated = await bookingService.decideBooking(
      req.params.id,
      req.user.id,
      req.validatedData.decision
    );

    if (!updated) {
      return res.status(400).json({
        success: false,
        message: "Booking not found or already processed.",
      });
    }

    res.status(200).json({
      success: true,
      message: `Booking ${req.validatedData.decision.toLowerCase()} successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatusController = async (
  req,
  res,
  next
) => {
  try {
    const updated = await bookingService.updateBookingStatus(
      req.params.id,
      req.user.id,
      req.validatedData.status
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Booking not found or status unchanged.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Booking status updated successfully.",
    });
  } catch (error) {
    next(error);
  }
};
