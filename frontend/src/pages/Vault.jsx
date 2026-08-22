import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import AddCredentialModal from "../components/vault/AddCredentialModal";

import {
  Plus,
  Search,
  ArrowUpAZ,
  Star,
  Trash2,
  KeyRound,
  Eye,
  Share2,
  ChevronLeft,
  ChevronRight,
  BriefcaseBusiness,
  Landmark,
  Users,
  Code2,
  Gamepad2,
  Folder,
  Loader2,
  RefreshCw,
} from "lucide-react";

import api from "../api/api";

const categoryLabels = {
  PERSONAL: "Personal",
  WORK: "Work",
  DEVELOPMENT: "Development",
  SOCIAL: "Social",
  BANKING: "Banking",
  ENTERTAINMENT: "Entertainment",
  OTHER: "Other",
};

const categoryIcons = {
  PERSONAL: Users,
  WORK: BriefcaseBusiness,
  DEVELOPMENT: Code2,
  SOCIAL: Users,
  BANKING: Landmark,
  ENTERTAINMENT: Gamepad2,
  OTHER: Folder,
};

function Vault() {
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const [credentials, setCredentials] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sortAsc, setSortAsc] = useState(true);
  const [activeTab, setActiveTab] = useState("all");

  const [showAddModal, setShowAddModal] = useState(false);

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const credentialsPerPage = 5;

  const categories = [
    { value: "All", label: "All categories" },
    { value: "PERSONAL", label: "Personal" },
    { value: "WORK", label: "Work" },
    { value: "DEVELOPMENT", label: "Development" },
    { value: "SOCIAL", label: "Social" },
    { value: "BANKING", label: "Banking" },
    { value: "ENTERTAINMENT", label: "Entertainment" },
    { value: "OTHER", label: "Other" },
  ];

  const getCategoryIcon = (category) => {
    return categoryIcons[category] || Folder;
  };

  const formatCategory = (category) => {
    return categoryLabels[category] || category || "Other";
  };

  // =========================================================
  // FETCH CREDENTIALS
  // =========================================================

  const fetchCredentials = useCallback(async () => {
    if (!user?.id) {
      setCredentials([]);
      return;
    }

    try {
      setLoading(true);
      setError("");

      // -----------------------------------------------------
      // TRASH
      // -----------------------------------------------------

      if (activeTab === "trash") {
        const response = await api.get("/vault/trash", {
          params: {
            userId: user.id,
          },
        });

        const data = response.data?.data || [];

        setCredentials(data);
        setTotalElements(data.length);
        setTotalPages(data.length > 0 ? 1 : 0);
        setCurrentPage(0);

        return;
      }

      // -----------------------------------------------------
      // SEARCH
      // -----------------------------------------------------

      if (search.trim()) {
        const response = await api.get("/vault/search", {
          params: {
            userId: user.id,
            keyword: search.trim(),
          },
        });

        let data = response.data?.data || [];

        // Category filter
        if (filter !== "All") {
          data = data.filter(
            (credential) => credential.category === filter
          );
        }

        // Favorites filter
        if (activeTab === "favorites") {
          data = data.filter(
            (credential) => credential.favorite === true
          );
        }

        // Recent
        if (activeTab === "recent") {
          data = [...data].sort(
            (a, b) =>
              new Date(b.updatedAt || b.createdAt || 0) -
              new Date(a.updatedAt || a.createdAt || 0)
          );
        } else {
          // Title sorting
          data.sort((a, b) =>
            sortAsc
              ? (a.title || "").localeCompare(b.title || "")
              : (b.title || "").localeCompare(a.title || "")
          );
        }

        setCredentials(data);
        setTotalElements(data.length);
        setTotalPages(data.length > 0 ? 1 : 0);
        setCurrentPage(0);

        return;
      }

      // -----------------------------------------------------
      // NORMAL PAGINATED VAULT
      // -----------------------------------------------------

      const response = await api.get("/vault", {
        params: {
          userId: user.id,
          category: filter !== "All" ? filter : undefined,
          title: undefined,
          username: undefined,
          website: undefined,
          page: currentPage,
          size: credentialsPerPage,
          sort: `title,${sortAsc ? "asc" : "desc"}`,
        },
      });

      const pageData = response.data?.data;

      let data = pageData?.content || [];

      // Favorites
      if (activeTab === "favorites") {
        data = data.filter(
          (credential) => credential.favorite === true
        );
      }

      // Recent
      if (activeTab === "recent") {
        data = [...data].sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt || 0) -
            new Date(a.updatedAt || a.createdAt || 0)
        );
      }

      setCredentials(data);

      if (activeTab === "favorites") {
        setTotalElements(data.length);
        setTotalPages(data.length > 0 ? 1 : 0);
        setCurrentPage(0);
      } else {
        setTotalElements(pageData?.totalElements || 0);
        setTotalPages(pageData?.totalPages || 0);
      }
    } catch (err) {
      console.error("Failed to fetch credentials:", err);

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        setError(
          "Your session has expired. Please login again."
        );
      } else {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Failed to load credentials."
        );
      }

      setCredentials([]);
      setTotalElements(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [
    user?.id,
    activeTab,
    search,
    filter,
    currentPage,
    sortAsc,
  ]);

  useEffect(() => {
    fetchCredentials();
  }, [fetchCredentials]);

  // =========================================================
  // TAB CHANGE
  // =========================================================

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setCurrentPage(0);
    setSearch("");
    setFilter("All");
    setError("");
  };

  // =========================================================
  // SEARCH
  // =========================================================

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(0);
  };

  // =========================================================
  // FILTER
  // =========================================================

  const handleFilter = (value) => {
    setFilter(value);
    setCurrentPage(0);
  };

  // =========================================================
  // SORT
  // =========================================================

  const handleSort = () => {
    setSortAsc((value) => !value);
    setCurrentPage(0);
  };

  // =========================================================
  // VIEW
  // =========================================================

  const handleView = (credentialId) => {
    navigate(`/vault/${credentialId}`);
  };

  // =========================================================
  // SHARE
  // =========================================================

  const handleShare = (credentialId) => {
    navigate(`/sharing?credential=${credentialId}`);
  };

  // =========================================================
  // ⭐ FAVORITE
  // =========================================================

 const handleFavoriteToggle = async (credential) => {
  console.log("⭐ FAVORITE CLICK");
console.log("Credential ID:", credential?.id);
console.log("User ID:", user?.id);
  if (!user?.id || !credential?.id) {
    return;
  }

  try {
    setError("");

    // Immediately update the star in the UI
    setCredentials((prev) =>
      prev.map((item) =>
        item.id === credential.id
          ? {
              ...item,
              favorite: !item.favorite,
            }
          : item
      )
    );

    // Update backend
    await api.put(
      `/vault/${credential.id}/favorite`,
      null,
      {
        params: {
          userId: user.id,
        },
      }
    );

    // If we are in Favorites tab and the user
    // removed the favorite, remove it from the list
    if (
      activeTab === "favorites" &&
      credential.favorite === true
    ) {
      setCredentials((prev) =>
        prev.filter(
          (item) => item.id !== credential.id
        )
      );
    }
  } catch (err) {
    console.error(
      "Failed to update favorite:",
      err
    );

    // Backend failed → restore previous state
    setCredentials((prev) =>
      prev.map((item) =>
        item.id === credential.id
          ? {
              ...item,
              favorite: credential.favorite,
            }
          : item
      )
    );

    setError(
      err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to update favorite."
    );
  }
};

  // =========================================================
  // REFRESH
  // =========================================================

  const handleRefresh = () => {
    fetchCredentials();
  };

  // =========================================================
  // DISPLAY DATA
  // =========================================================

  const displayCredentials = useMemo(() => {
    const data = [...credentials];

    if (activeTab === "recent") {
      return data.sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0)
      );
    }

    return data.sort((a, b) =>
      sortAsc
        ? (a.title || "").localeCompare(
            b.title || ""
          )
        : (b.title || "").localeCompare(
            a.title || ""
          )
    );
  }, [credentials, sortAsc, activeTab]);

  const startIndex =
    totalElements === 0
      ? 0
      : currentPage * credentialsPerPage;

  const endIndex =
    totalElements === 0
      ? 0
      : Math.min(
          startIndex + displayCredentials.length,
          totalElements
        );

  const visibleTotalPages =
    activeTab === "trash" ||
    activeTab === "favorites" ||
    activeTab === "recent" ||
    search.trim()
      ? totalElements > 0
        ? 1
        : 0
      : totalPages;

  // =========================================================
  // LOGIN CHECK
  // =========================================================

  if (!user?.id) {
    return (
      <div className="mx-auto flex min-h-[400px] w-full max-w-[1400px] items-center justify-center">
        <div className="text-center">
          <KeyRound className="mx-auto mb-4 h-10 w-10 text-[#8996AD]" />

          <h2 className="font-display text-xl font-semibold text-[#E7ECF5]">
            Please login
          </h2>

          <p className="mt-2 text-sm text-[#8996AD]">
            Login to access your SecureVault credentials.
          </p>

          <button
            type="button"
            onClick={() => navigate("/login")}
            className="mt-5 rounded-lg bg-[#3E6BF0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580F5]"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="mx-auto w-full max-w-[1400px]">

      {/* HEADER */}
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h1 className="font-display text-[30px] font-bold tracking-tight text-[#E7ECF5]">
            {activeTab === "trash"
              ? "Trash"
              : activeTab === "favorites"
              ? "Favorites"
              : activeTab === "recent"
              ? "Recent credentials"
              : "All credentials"}
          </h1>

          <p className="mt-1 text-sm text-[#8996AD]">
            {activeTab === "trash"
              ? `${totalElements} deleted credentials`
              : `${totalElements} credentials`}
          </p>
        </div>

        <div className="flex items-center gap-3">

          <button
            type="button"
            onClick={() => navigate("/trash")}
            className="flex h-11 items-center gap-2 rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm font-semibold text-[#E7ECF5] transition hover:border-[#3E6BF0]"
          >
            <Trash2 className="h-4 w-4" />
            Trash
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="flex h-11 items-center gap-2 rounded-lg bg-[#3E6BF0] px-5 text-sm font-semibold text-white transition hover:bg-[#5580F5]"
          >
            <Plus className="h-5 w-5" />
            Add credential
          </button>

        </div>
      </div>

      {/* TABS */}
      <div className="mb-5 flex items-center gap-1 overflow-x-auto border-b border-[#232D40]">

        <button
          type="button"
          onClick={() => handleTabChange("all")}
          className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition ${
            activeTab === "all"
              ? "border-[#3E6BF0] text-[#3E6BF0]"
              : "border-transparent text-[#8996AD] hover:text-[#E7ECF5]"
          }`}
        >
          All Credentials
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("favorites")}
          className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
            activeTab === "favorites"
              ? "border-[#3E6BF0] text-[#3E6BF0]"
              : "border-transparent text-[#8996AD] hover:text-[#E7ECF5]"
          }`}
        >
          <Star className="h-4 w-4" />
          Favorites
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("recent")}
          className={`shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition ${
            activeTab === "recent"
              ? "border-[#3E6BF0] text-[#3E6BF0]"
              : "border-transparent text-[#8996AD] hover:text-[#E7ECF5]"
          }`}
        >
          Recent
        </button>

      </div>

      {/* SEARCH + FILTER */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row">

        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#8996AD]" />

          <input
            type="text"
            value={search}
            onChange={(event) =>
              handleSearch(event.target.value)
            }
            placeholder="Search by title or username..."
            className="h-11 w-full rounded-lg border border-[#232D40] bg-[#111827] pl-11 pr-4 text-sm text-[#E7ECF5] outline-none placeholder:text-[#8996AD] focus:border-[#3E6BF0] focus:ring-2 focus:ring-[#3E6BF0]/30"
          />
        </div>

        <div className="flex gap-3">

          <select
            value={filter}
            onChange={(event) =>
              handleFilter(event.target.value)
            }
            className="h-11 min-w-[180px] rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm text-[#E7ECF5] outline-none focus:border-[#3E6BF0]"
          >
            {categories.map((category) => (
              <option
                key={category.value}
                value={category.value}
              >
                {category.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleSort}
            title={
              sortAsc
                ? "A to Z"
                : "Z to A"
            }
            className="flex h-11 min-w-[180px] items-center justify-between rounded-lg border border-[#232D40] bg-[#111827] px-4 text-sm text-[#E7ECF5] transition hover:border-[#3E6BF0]"
          >
            <span className="flex items-center gap-2">
              <ArrowUpAZ className="h-5 w-5 text-[#8996AD]" />
              Title ({sortAsc ? "A-Z" : "Z-A"})
            </span>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh"
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#232D40] bg-[#111827] text-[#8996AD] transition hover:border-[#3E6BF0] hover:text-[#E7ECF5] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>

        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-5 flex items-center justify-between gap-4 rounded-lg border border-[#E5534B]/40 bg-[#E5534B]/10 px-4 py-3 text-sm text-[#E5534B]">
          <span>{error}</span>

          <button
            type="button"
            onClick={handleRefresh}
            className="shrink-0 rounded-md border border-[#E5534B]/40 px-3 py-1.5 font-semibold transition hover:bg-[#E5534B]/10"
          >
            Retry
          </button>
        </div>
      )}

      {/* CREDENTIAL LIST */}
      <div className="overflow-hidden rounded-xl border border-[#232D40] bg-[#111827]">

        <div className="hidden grid-cols-[minmax(0,1fr)_auto] items-center border-b border-[#232D40] px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#8996AD] md:grid">
          <span>Credential</span>
          <span>Actions</span>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#3E6BF0]" />

            <p className="mt-3 text-sm text-[#8996AD]">
              Loading credentials...
            </p>
          </div>
        ) : displayCredentials.length === 0 ? (

          /* EMPTY */
          <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">

            <KeyRound className="mb-4 h-10 w-10 text-[#8996AD]" />

            <h3 className="font-display text-lg font-semibold text-[#E7ECF5]">
              {activeTab === "trash"
                ? "Trash is empty"
                : activeTab === "favorites"
                ? "No favorite credentials"
                : activeTab === "recent"
                ? "No recent credentials"
                : "No credentials found"}
            </h3>

            <p className="mt-1 text-sm text-[#8996AD]">
              {activeTab === "trash"
                ? "Deleted credentials will appear here."
                : activeTab === "favorites"
                ? "Click the star icon on a credential to add it to favorites."
                : search
                ? "Try changing your search."
                : "Add your first credential to get started."}
            </p>

            {!search &&
              activeTab !== "trash" &&
              activeTab !== "favorites" &&
              activeTab !== "recent" && (
                <button
                  type="button"
                  onClick={() =>
                    setShowAddModal(true)
                  }
                  className="mt-5 flex items-center gap-2 rounded-lg bg-[#3E6BF0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5580F5]"
                >
                  <Plus className="h-4 w-4" />
                  Add credential
                </button>
              )}

          </div>
        ) : (

          /* CREDENTIALS */
          displayCredentials.map((credential) => {

            const Icon = getCategoryIcon(
              credential.category
            );

            const isFavorite =
              credential.favorite === true;

            return (
              <div
                key={credential.id}
                className="group flex min-h-[78px] items-center justify-between gap-4 border-b border-[#232D40] px-5 py-3.5 last:border-b-0 hover:bg-[#162033]/70"
              >

                {/* LEFT */}
                <div className="flex min-w-0 items-center gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#3E6BF0]/10 text-[#3E6BF0]">
                    <Icon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">

                    <p className="truncate text-sm font-semibold text-[#E7ECF5]">
                      {credential.title}
                    </p>

                    <p className="mt-0.5 truncate text-xs text-[#8996AD]">
                      {credential.username}
                    </p>

                  </div>

                </div>

                {/* ACTIONS */}
                <div className="flex shrink-0 items-center gap-3">

                  <span className="hidden rounded-full border border-[#2A354A] bg-[#182235] px-3 py-1 text-xs font-medium text-[#8FA9D6] sm:inline-flex">
                    {formatCategory(
                      credential.category
                    )}
                  </span>

                  {/* ⭐ FAVORITE BUTTON */}
                  <button
                    type="button"
                    title={
                      isFavorite
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                    onClick={() =>
                      handleFavoriteToggle(
                        credential
                      )
                    }
                    className={`rounded-lg p-2 transition hover:bg-[#1A2333] ${
                      isFavorite
                        ? "text-[#E0A527]"
                        : "text-[#8996AD] hover:text-[#E0A527]"
                    }`}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        isFavorite
                          ? "fill-[#E0A527]"
                          : ""
                      }`}
                    />
                  </button>

                  {/* VIEW */}
                  <button
                    type="button"
                    onClick={() =>
                      handleView(credential.id)
                    }
                    className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-[#E7ECF5] transition hover:bg-[#1A2333] hover:text-white"
                  >
                    <Eye className="h-4 w-4" />

                    <span className="hidden sm:inline">
                      View
                    </span>
                  </button>

                  {/* SHARE */}
                  {activeTab !== "trash" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleShare(
                          credential.id
                        )
                      }
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold text-[#E7ECF5] transition hover:bg-[#1A2333] hover:text-[#7C6FF0]"
                    >
                      <Share2 className="h-4 w-4" />

                      <span className="hidden sm:inline">
                        Share
                      </span>
                    </button>
                  )}

                </div>
              </div>
            );
          })
        )}

      </div>

      {/* PAGINATION */}
      {totalElements > 0 && (
        <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">

          <p className="text-sm text-[#8996AD]">
            Showing{" "}
            <span className="text-[#E7ECF5]">
              {startIndex + 1}-{endIndex}
            </span>{" "}
            of{" "}
            <span className="text-[#E7ECF5]">
              {totalElements}
            </span>
          </p>

          {visibleTotalPages > 1 && (
            <div className="flex items-center gap-1">

              <button
                type="button"
                disabled={currentPage === 0}
                onClick={() =>
                  setCurrentPage(
                    (page) =>
                      Math.max(0, page - 1)
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#232D40] bg-[#111827] text-[#8996AD] transition hover:border-[#3E6BF0] hover:text-[#E7ECF5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {Array.from(
                { length: visibleTotalPages },
                (_, index) => index
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() =>
                    setCurrentPage(page)
                  }
                  className={`h-9 min-w-9 rounded-lg border px-3 text-sm font-medium transition ${
                    currentPage === page
                      ? "border-[#3E6BF0] bg-[#3E6BF0] text-white"
                      : "border-[#232D40] bg-[#111827] text-[#8996AD] hover:border-[#3E6BF0] hover:text-[#E7ECF5]"
                  }`}
                >
                  {page + 1}
                </button>
              ))}

              <button
                type="button"
                disabled={
                  currentPage >=
                  visibleTotalPages - 1
                }
                onClick={() =>
                  setCurrentPage(
                    (page) =>
                      Math.min(
                        visibleTotalPages - 1,
                        page + 1
                      )
                  )
                }
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#232D40] bg-[#111827] text-[#8996AD] transition hover:border-[#3E6BF0] hover:text-[#E7ECF5] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

            </div>
          )}

        </div>
      )}

      {/* ADD MODAL */}
      {showAddModal && (
        <AddCredentialModal
          isOpen={showAddModal}
          onClose={() =>
            setShowAddModal(false)
          }
          onSuccess={fetchCredentials}
        />
      )}

    </div>
  );
}

export default Vault;