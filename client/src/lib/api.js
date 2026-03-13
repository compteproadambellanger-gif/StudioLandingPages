export const API_BASE = 'http://localhost/studiodelandingpages/server/api';

/**
 * Base request helper. Sets Content-Type, stringifies body,
 * and throws a descriptive error on non-ok responses.
 *
 * @param {string} endpoint - Path relative to API_BASE (e.g. '/projects.php')
 * @param {RequestInit} options - Standard fetch options
 * @returns {Promise<any>} Parsed JSON response body
 */
async function request(endpoint, options = {}) {
  const { body, headers, ...rest } = options;

  const fetchOptions = {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  if (body !== undefined) {
    fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, fetchOptions);

  if (!response.ok) {
    let errorMessage = `Request failed with status ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData && errorData.message) {
        errorMessage = errorData.message;
      } else if (errorData && errorData.error) {
        errorMessage = errorData.error;
      }
    } catch {
      // Body was not JSON — keep the default status message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

/**
 * Fetch all projects.
 * @returns {Promise<Array>}
 */
export async function getProjects() {
  return request('/projects.php');
}

/**
 * Fetch a single project by ID.
 * @param {number|string} id
 * @returns {Promise<Object>}
 */
export async function getProject(id) {
  return request(`/projects.php?id=${encodeURIComponent(id)}`);
}

/**
 * Create a new project.
 * @param {string} name
 * @returns {Promise<Object>}
 */
export async function createProject(name) {
  return request('/projects.php', {
    method: 'POST',
    body: { name },
  });
}

/**
 * Update an existing project.
 * @param {number|string} id
 * @param {Object} data - Fields to update (e.g. { name, blocks, status })
 * @returns {Promise<Object>}
 */
export async function updateProject(id, data) {
  return request('/projects.php', {
    method: 'PUT',
    body: { id, ...data },
  });
}

/**
 * Delete a project by ID.
 * @param {number|string} id
 * @returns {Promise<Object>}
 */
export async function deleteProject(id) {
  return request('/projects.php', {
    method: 'DELETE',
    body: { id },
  });
}

/**
 * Publish a project.
 * @param {number|string} projectId
 * @returns {Promise<Object>}
 */
export async function publishProject(projectId) {
  return request('/publish.php', {
    method: 'POST',
    body: { project_id: projectId },
  });
}

/**
 * Fetch analytics data for a project.
 * @param {number|string} projectId
 * @returns {Promise<Object>}
 */
export async function getAnalytics(projectId) {
  return request(`/analytics.php?project_id=${encodeURIComponent(projectId)}`);
}
