import '@testing-library/jest-dom'

// Import Jest's expect
const { expect } = require('@jest/globals')
global.expect = expect

// Setup your global mocks
global.strictLLMResult = jest.fn()

// If you're using jest-dom matchers
require('@testing-library/jest-dom')

// Mock your config
const mockConfig = {
  buildMode: "standalone",
  isApp: false,
  apiEndpoint: "http://localhost:3000",
  googleApiKey: "",
  googleApiEndpoint: "",
  modelConfig: {
    models: ["gpt-4", "gpt-3.5-turbo"],
    defaultModel: "gpt-3.5-turbo",
  },
}

// Setup any other global mocks or configurations
jest.mock('./app/config/client', () => ({
  clientConfig: {
    modelConfig: {
      models: ["gpt-4", "gpt-3.5-turbo"],
      defaultModel: "gpt-3.5-turbo",
    },
  },
}), { virtual: true })

// Mock meta tag query
document.querySelector = jest.fn((selector) => {
  if (selector === 'meta[name="config"]') {
    return {
      content: JSON.stringify(mockConfig)
    }
  }
  return null
})

// Mock getClientConfig
jest.mock("@/app/config/client", () => ({
  clientConfig: {
    modelConfig: {
      models: ["gpt-4", "gpt-3.5-turbo"],
      defaultModel: "gpt-3.5-turbo",
    },
  },
  getClientConfig: () => ({
    isApp: false,
    apiEndpoint: "http://localhost:3000",
    googleApiKey: "",
    googleApiEndpoint: "",
    modelConfig: {
      models: ["gpt-4", "gpt-3.5-turbo"],
      defaultModel: "gpt-3.5-turbo",
    }
  })
}))

// 扩展 expect
expect.extend({
  toBeValidPlan (received) {
    const isValid = received &&
      Array.isArray(received.taskGroups) &&
      received.taskGroups.length > 0

    return {
      message: () =>
        `expected ${received} to be a valid plan with at least one task group`,
      pass: isValid,
    }
  },
})