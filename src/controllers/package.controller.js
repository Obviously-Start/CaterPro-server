
import {
  getAllActivePackages,
  getPackageById,
  getManagerPackages,
  createPackage,
  updatePackage,
  deactivatePackage,
} from "../services/package.service.js";

export const getPackages = async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice, sort, page, limit } =
      req.query;

    const min = minPrice === undefined ? undefined : Number(minPrice);
    const max = maxPrice === undefined ? undefined : Number(maxPrice);

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0)) ||
      (min !== undefined && max !== undefined && min > max)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid package price range.",
      });
    }

    if (
      category &&
      !/^[a-f\d]{24}$/i.test(String(category))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const result = await getAllActivePackages({
      search: String(search || "").slice(0, 100),
      category: String(category || ""),
      minPrice: min,
      maxPrice: max,
      sort: ["newest", "price-low", "price-high"].includes(sort)
        ? sort
        : "newest",
      page: Number(page) || 1,
      limit: Number(limit) || 9,
    });

    res.status(200).json({
      success: true,
      total: result.total,
      pagination: {
        currentPage: result.page,
        totalPages: result.totalPages,
        limit: result.limit,
      },
      data: result.packages,
    });
  } catch (error) {
    next(error);
  }
};

export const getPackage = async (req, res, next) => {
  try {
    const packageData = await getPackageById(req.params.id);

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: "Package not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: packageData,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyPackages = async (req, res, next) => {
  try {
    const packages = await getManagerPackages(req.user.id);

    res.status(200).json({
      success: true,
      total: packages.length,
      data: packages,
    });
  } catch (error) {
    next(error);
  }
};

export const addPackage = async (req, res, next) => {
  try {
    const packageData = await createPackage(
      req.validatedData,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: "Package created successfully.",
      data: packageData,
    });
  } catch (error) {
    next(error);
  }
};

export const editPackage = async (req, res, next) => {
  try {
    const packageData = await updatePackage(
      req.params.id,
      req.validatedData,
      req.user.id
    );

    if (!packageData) {
      return res.status(404).json({
        success: false,
        message: "Package not found or you do not own this package.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Package updated successfully.",
      data: packageData,
    });
  } catch (error) {
    next(error);
  }
};

export const removePackage = async (req, res, next) => {
  try {
    const deleted = await deactivatePackage(
      req.params.id,
      req.user.id
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Package not found or you do not own this package.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Package deactivated successfully.",
    });
  } catch (error) {
    next(error);
  }
};
