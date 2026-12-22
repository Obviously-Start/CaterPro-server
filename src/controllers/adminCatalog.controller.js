
import * as adminCatalogService from "../services/adminCatalog.service.js";

const parsePagination = (query) => {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    return null;
  }

  return { page, limit };
};

const validateStatus = (status) =>
  !status || ["active", "inactive"].includes(status);

export const getAdminCategoriesController = async (
  req,
  res,
  next
) => {
  try {
    const pagination = parsePagination(req.query);

    if (!pagination || !validateStatus(req.query.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid filter or pagination values.",
      });
    }

    const result = await adminCatalogService.getAdminCategories({
      search: String(req.query.search || ""),
      status: req.query.status || "",
      ...pagination,
    });

    res.status(200).json({
      success: true,
      data: result.categories,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminPackagesController = async (
  req,
  res,
  next
) => {
  try {
    const pagination = parsePagination(req.query);

    if (!pagination || !validateStatus(req.query.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid filter or pagination values.",
      });
    }

    const result = await adminCatalogService.getAdminPackages({
      search: String(req.query.search || ""),
      status: req.query.status || "",
      categoryId: String(req.query.categoryId || ""),
      ...pagination,
    });

    res.status(200).json({
      success: true,
      data: result.packages,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategoryVisibilityController = async (
  req,
  res,
  next
) => {
  try {
    const result =
      await adminCatalogService.updateCategoryVisibility(
        req.params.id,
        req.validatedData.isActive
      );

    res.status(200).json({
      success: true,
      message: "Category visibility updated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePackageVisibilityController = async (
  req,
  res,
  next
) => {
  try {
    const result =
      await adminCatalogService.updatePackageVisibility(
        req.params.id,
        req.validatedData.isActive
      );

    res.status(200).json({
      success: true,
      message: "Package visibility updated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
