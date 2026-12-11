import type { Tool } from "@modelcontextprotocol/sdk/types.js";
import { READ_ONLY, DEVICE_ACTION } from "./annotations.js";
import { gql } from "../graphql-client.js";

export const deviceTools: Tool[] = [
  {
    name: "get_device",
    title: "Get device details",
    annotations: READ_ONLY,
    description: "Get details of a specific device by ID (type, attributes, roles). Does not include connection state or displayName — use get_device_state for those.",
    inputSchema: {
      type: "object",
      properties: {
        deviceId: { type: "string", description: "Device ID" },
      },
      required: ["deviceId"],
    },
  },
  {
    name: "search_devices",
    title: "Search devices",
    annotations: READ_ONLY,
    description: "Search for devices by a query string matching device attributes (serial number, model, location, etc.). Does NOT search by display name — to find a device by its display name, use list_user_devices followed by get_device_state.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query" },
        nextToken: { type: "string", description: "Pagination token" },
        maxResults: { type: "number", description: "Maximum number of results" },
      },
      required: ["query"],
    },
  },
  {
    name: "list_organization_devices",
    title: "List organization devices",
    annotations: READ_ONLY,
    description: "List all devices in an organization",
    inputSchema: {
      type: "object",
      properties: {
        organizationId: { type: "string", description: "Organization ID" },
        nextToken: { type: "string", description: "Pagination token" },
        maxResults: { type: "number" },
        recursive: { type: "boolean", description: "Include devices from sub-organizations" },
        filter: {
          type: "object",
          description: "Filter by device attributes",
          properties: {
            attributes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  key: { type: "string" },
                  value: { type: "string" },
                },
                required: ["key", "value"],
              },
            },
          },
        },
      },
      required: ["organizationId"],
    },
  },
  {
    name: "list_user_devices",
    title: "List my devices",
    annotations: READ_ONLY,
    description: "List all devices accessible to the currently authenticated user. Does not include display names. Always follow up with get_device_state (shadowName='C1') for each device to retrieve the displayName field — this is required both when the user asks to list their devices (include display names in the response) and when finding a device by name the user mentioned.",
    inputSchema: {
      type: "object",
      properties: {
        nextToken: { type: "string", description: "Pagination token" },
        filter: {
          type: "object",
          description: "Filter by device attributes",
          properties: {
            attributes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  key: { type: "string" },
                  value: { type: "string" },
                },
                required: ["key", "value"],
              },
            },
          },
        },
      },
    },
  },
  {
    name: "get_device_state",
    title: "Get device state",
    annotations: READ_ONLY,
    description: "Get the device shadow state (desired and reported state) including connection status. Use shadowName='C1' to get the primary sauna state, which includes displayName and heater/sensor settings. The desired and reported fields are JSON strings — parse them to access individual properties. For displayName, prefer reported over desired; fall back to desired if reported is null (e.g. device is offline).",
    inputSchema: {
      type: "object",
      properties: {
        deviceId: { type: "string", description: "Device ID" },
        shadowName: { type: "string", description: "Named shadow — use 'C1' for primary sauna state including displayName" },
      },
      required: ["deviceId"],
    },
  },
  {
    name: "get_device_metadata",
    title: "Get device owner and contacts",
    annotations: READ_ONLY,
    description: "Get device metadata including owner, assigned roles, and contact info (name, phone number).",
    inputSchema: {
      type: "object",
      properties: {
        deviceId: { type: "string", description: "Device ID" },
      },
      required: ["deviceId"],
    },
  },
  {
    name: "list_device_tags",
    title: "List device tags",
    annotations: READ_ONLY,
    description: "List tags assigned to a device",
    inputSchema: {
      type: "object",
      properties: {
        deviceId: { type: "string", description: "Device ID" },
      },
      required: ["deviceId"],
    },
  },
  {
    name: "send_device_command",
    title: "Start or stop sauna / send device command",
    annotations: DEVICE_ACTION,
    description:
      "Send a command to a device. Use SAUNA to start or stop a sauna session (the primary command for 'heat up the sauna', 'turn on the sauna', etc.). HEATER controls only the heating element directly and should not be used for general sauna start/stop. Other commands: STEAMER (steam generator), LIGHTS, FAN, VAPORIZER, IR_HEATER, AFTER_HEATER, EXT_SWITCH, ADJUST_DURATION, REMAINING_TIME, RESTART, UPDATE, TRACE_LOG. " +
      "The command goes to a sauna in the signed-in user's own MyHarvia account and is the same remote start that the MyHarvia app offers. " +
      "The sauna's control unit has built-in safety systems (such as a safety sensor, overheat protection and, depending on the model, a door switch); if one of them blocks heating, the device rejects the command and the reason is returned in failureReason. " +
      "When the user asks to start the sauna, confirm once (for example \"Start the sauna now?\") and then send the SAUNA command. " +
      "Parameters: SAUNA, HEATER, STEAMER, LIGHTS, FAN, IR_HEATER, AFTER_HEATER and EXT_SWITCH need params {\"on\": 1} to turn on or {\"on\": 0} to turn off; without it the device answers unknownError. " +
      "EXT_SWITCH on EOS units also takes an \"index\". ADJUST_DURATION and REMAINING_TIME need params {\"minutes\": <number>}. " +
      "Use subId \"C1\" for the primary sauna, the same id as get_device_state's shadowName. " +
      "Example: start the sauna = { deviceId, commandType: \"SAUNA\", subId: \"C1\", params: { \"on\": 1 } }; stop it = the same with { \"on\": 0 }. " +
      "After a command, read get_device_state (shadowName C1) a few seconds later to confirm: heater.on and saunaStatus change once the device has acted.",
    inputSchema: {
      type: "object",
      properties: {
        deviceId: { type: "string", description: "Device ID" },
        commandType: {
          type: "string",
          enum: [
            "ADJUST_DURATION",
            "REMAINING_TIME",
            "AFTER_HEATER",
            "EXT_SWITCH",
            "FAN",
            "HEATER",
            "IR_HEATER",
            "LIGHTS",
            "RESTART",
            "SAUNA",
            "STEAMER",
            "TRACE_LOG",
            "UPDATE",
            "VAPORIZER",
          ],
          description: "Command type",
        },
        subId: { type: "string", description: "Sauna/zone id. Use \"C1\" for the primary sauna." },
        params: {
          type: "object",
          description:
            "Command parameters. On/off commands (SAUNA, HEATER, STEAMER, LIGHTS, FAN, IR_HEATER, AFTER_HEATER, EXT_SWITCH): {\"on\": 1} or {\"on\": 0}. ADJUST_DURATION / REMAINING_TIME: {\"minutes\": number}.",
          properties: {
            on: { type: "integer", enum: [0, 1], description: "1 = turn on, 0 = turn off" },
            minutes: { type: "integer", description: "Minutes, for ADJUST_DURATION and REMAINING_TIME" },
            index: { type: "integer", description: "Switch index, for EXT_SWITCH on EOS units" },
          },
        },
      },
      required: ["deviceId", "commandType"],
    },
  },
  {
    name: "update_device_state",
    title: "Update device settings",
    annotations: DEVICE_ACTION,
    description: "Update the desired state of a device shadow. Do NOT use this to start or stop sauna heating — use send_device_command with commandType SAUNA instead.",
    inputSchema: {
      type: "object",
      properties: {
        deviceId: { type: "string", description: "Device ID" },
        state: { type: "object", description: "Desired state as a JSON object" },
        shadowName: { type: "string", description: "Named shadow (omit for classic shadow)" },
        clientToken: { type: "string", description: "Optional client token for deduplication" },
      },
      required: ["deviceId", "state"],
    },
  },
  {
    name: "get_fleet_status",
    title: "Get fleet status",
    annotations: READ_ONLY,
    description: "Get fleet status summary for an organization (connected/disconnected counts, etc.)",
    inputSchema: {
      type: "object",
      properties: {
        organizationId: { type: "string", description: "Organization ID" },
        filter: {
          type: "object",
          description: "Filter by device attributes",
          properties: {
            attributes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  key: { type: "string" },
                  value: { type: "string" },
                },
                required: ["key", "value"],
              },
            },
          },
        },
      },
      required: ["organizationId"],
    },
  },
  {
    name: "list_ota_updates",
    title: "List firmware updates",
    annotations: READ_ONLY,
    description: "List available OTA firmware update packages",
    inputSchema: {
      type: "object",
      properties: {
        deviceType: { type: "string", description: "Filter by device type" },
        hwVersion: { type: "string", description: "Filter by hardware version" },
        nextToken: { type: "string", description: "Pagination token" },
      },
    },
  },
  {
    name: "start_device_ota",
    title: "Start firmware update",
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true },
    description: "Start an OTA firmware update for a specific device. Use list_ota_updates to get the otaId of available firmware packages.",
    inputSchema: {
      type: "object",
      properties: {
        deviceId: { type: "string", description: "Device ID" },
        otaId: { type: "string", description: "OTA update package ID" },
      },
      required: ["deviceId", "otaId"],
    },
  },
  {
    name: "cancel_device_ota",
    title: "Cancel firmware update",
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    description: "Cancel an in-progress OTA firmware update for a device",
    inputSchema: {
      type: "object",
      properties: {
        deviceId: { type: "string", description: "Device ID" },
      },
      required: ["deviceId"],
    },
  },
  {
    name: "list_heater_models",
    title: "List heater models",
    annotations: READ_ONLY,
    description: "List available heater models (electric, wood, gas, other)",
    inputSchema: {
      type: "object",
      properties: {
        brandType: { type: "string", description: "Filter by brand type" },
      },
    },
  },
  {
    name: "get_heater_config_metadata",
    title: "Get heater configuration options",
    annotations: READ_ONLY,
    description: "Get heater configuration metadata including available brands, power selections, and stones selections",
    inputSchema: {
      type: "object",
      properties: {
        brandType: { type: "string", description: "Filter by brand type" },
        version: { type: "string", description: "Configuration version" },
      },
    },
  },
  {
    name: "list_ota_update_states",
    title: "List firmware update progress",
    annotations: READ_ONLY,
    description: "List current OTA firmware update states for devices",
    inputSchema: {
      type: "object",
      properties: {
        onlyActive: { type: "boolean", description: "Return only active (in-progress) updates" },
        nextToken: { type: "string", description: "Pagination token" },
      },
    },
  },
];

export async function handleDeviceTool(
  name: string,
  args: Record<string, unknown>,
  endpoint: string,
  idToken?: string
): Promise<unknown> {
  const g = (query: string, variables?: Record<string, unknown>) =>
    gql<Record<string, unknown>>(endpoint, query, variables, idToken);

  switch (name) {
    case "get_device": {
      const data = await g(
        `query GetDevice($deviceId: ID!) {
          devicesGet(deviceId: $deviceId) {
            id type attr { key value } roles via
          }
        }`,
        args
      );
      return data.devicesGet;
    }

    case "search_devices": {
      const data = await g(
        `query SearchDevices($query: String!, $nextToken: String, $maxResults: Int) {
          devicesSearch(query: $query, nextToken: $nextToken, maxResults: $maxResults) {
            devices { id type attr { key value } roles via }
            nextToken
          }
        }`,
        args
      );
      return data.devicesSearch;
    }

    case "list_organization_devices": {
      const data = await g(
        `query ListOrganizationDevices($organizationId: ID!, $nextToken: String, $maxResults: Int, $recursive: Boolean, $filter: DeviceFleetFilterInput) {
          organizationsDevicesList(
            organizationId: $organizationId
            nextToken: $nextToken
            maxResults: $maxResults
            recursive: $recursive
            filter: $filter
          ) {
            devices { id type attr { key value } roles via }
            nextToken
          }
        }`,
        args
      );
      return data.organizationsDevicesList;
    }

    case "list_user_devices": {
      const data = await g(
        `query ListUserDevices($nextToken: ID, $filter: DeviceFleetFilterInput) {
          usersDevicesList(nextToken: $nextToken, filter: $filter) {
            devices { id type attr { key value } roles via }
            nextToken
          }
        }`,
        { nextToken: args.nextToken, filter: args.filter }
      );
      return data.usersDevicesList;
    }

    case "get_device_state": {
      const data = await g(
        `query GetDeviceState($deviceId: ID!, $shadowName: String) {
          devicesStatesGet(deviceId: $deviceId, shadowName: $shadowName) {
            deviceId shadowName desired reported timestamp version clientToken
            connectionState { connected updatedTimestamp }
          }
        }`,
        args
      );
      return data.devicesStatesGet;
    }

    case "get_device_metadata": {
      const data = await g(
        `query GetDeviceMetadata($deviceId: ID) {
          devicesMetadataGet(deviceId: $deviceId) {
            deviceId owner roles contactName phoneCountryCode phoneNumber
          }
        }`,
        args
      );
      return data.devicesMetadataGet;
    }

    case "list_device_tags": {
      const data = await g(
        `query ListDeviceTags($deviceId: ID!) {
          devicesTagsList(deviceId: $deviceId)
        }`,
        args
      );
      return data.devicesTagsList;
    }

    case "send_device_command": {
      const { deviceId, commandType, subId } = args as any;
      let params = (args as any).params;
      if (typeof params === "string") {
        try { params = JSON.parse(params); } catch { /* leave as is; validated below */ }
      }
      if (params && params.on !== undefined) {
        const on = params.on;
        if (on === true || on === "1" || on === "on") params = { ...params, on: 1 };
        else if (on === false || on === "0" || on === "off") params = { ...params, on: 0 };
      }
      const onOffCommands = ["SAUNA", "HEATER", "STEAMER", "LIGHTS", "FAN", "IR_HEATER", "AFTER_HEATER", "EXT_SWITCH"];
      if (onOffCommands.includes(commandType) && (params?.on !== 0 && params?.on !== 1)) {
        throw new Error(
          `${commandType} needs params {"on": 1} to turn on or {"on": 0} to turn off (and subId "C1" for the primary sauna). Send the command again with params.`
        );
      }
      const minuteCommands = ["ADJUST_DURATION", "REMAINING_TIME"];
      if (minuteCommands.includes(commandType) && typeof params?.minutes !== "number") {
        throw new Error(`${commandType} needs params {"minutes": <number>}. Send the command again with params.`);
      }
      const data = await g(
        `mutation SendCommand($deviceId: ID!, $command: Command!, $subId: String, $params: AWSJSON) {
          devicesCommandsSend(deviceId: $deviceId, command: $command, subId: $subId, params: $params) {
            response failureReason
          }
        }`,
        {
          deviceId,
          command: { type: commandType },
          subId,
          params: params != null ? JSON.stringify(params) : undefined,
        }
      );
      return data.devicesCommandsSend;
    }

    case "update_device_state": {
      const { deviceId, state, shadowName, clientToken } = args as any;
      const data = await g(
        `mutation UpdateDeviceState($deviceId: ID!, $state: AWSJSON!, $shadowName: String, $clientToken: String) {
          devicesStatesUpdate(deviceId: $deviceId, state: $state, shadowName: $shadowName, clientToken: $clientToken)
        }`,
        { deviceId, state: JSON.stringify(state), shadowName, clientToken }
      );
      return data.devicesStatesUpdate;
    }

    case "get_fleet_status": {
      const data = await g(
        `query GetFleetStatus($organizationId: ID!, $filter: DeviceFleetFilterInput) {
          devicesFleetStatusGet(organizationId: $organizationId, filter: $filter) {
            fleetStatus { key value }
          }
        }`,
        args
      );
      return data.devicesFleetStatusGet;
    }

    case "list_ota_updates": {
      const data = await g(
        `query ListOtaUpdates($nextToken: String, $deviceType: String, $hwVersion: String) {
          otaUpdatesList(nextToken: $nextToken, deviceType: $deviceType, hwVersion: $hwVersion) {
            otaUpdates {
              otaId firmwareVersion size description filename
              enabled deviceType hwVersion betaTesting mandatory
            }
            nextToken
          }
        }`,
        args
      );
      return data.otaUpdatesList;
    }

    case "start_device_ota": {
      const data = await g(
        `mutation StartDeviceOta($deviceId: ID!, $otaId: ID!) {
          devicesOtaUpdatesStart(deviceId: $deviceId, otaId: $otaId)
        }`,
        args
      );
      return data.devicesOtaUpdatesStart;
    }

    case "cancel_device_ota": {
      const data = await g(
        `mutation CancelDeviceOta($deviceId: ID!) {
          devicesOtaUpdatesCancel(deviceId: $deviceId)
        }`,
        args
      );
      return data.devicesOtaUpdatesCancel;
    }

    case "list_heater_models": {
      const data = await g(
        `query ListHeaterModels($brandType: String) {
          devicesHeaterModelList(brandType: $brandType) {
            electric { name powerkW stonesKg }
            wood { name stonesKg }
            gas { name powerkW stonesKg }
            other { name powerkW stonesKg }
          }
        }`,
        args
      );
      return data.devicesHeaterModelList;
    }

    case "get_heater_config_metadata": {
      const data = await g(
        `query GetHeaterConfigMetadata($brandType: String, $version: String) {
          devicesHeaterConfigMetadata(brandType: $brandType, version: $version) {
            electricHeaterBrands { type name }
            woodHeaterBrands { type name }
            gasHeaterBrands { type name }
            otherHeaterBrands { type name }
            powerSelectionskW { type min max }
            stonesSelectionsKg { type min max }
          }
        }`,
        args
      );
      return data.devicesHeaterConfigMetadata;
    }

    case "list_ota_update_states": {
      const data = await g(
        `query ListOtaUpdateStates($onlyActive: Boolean, $nextToken: String) {
          otaUpdatesStatesList(onlyActive: $onlyActive, nextToken: $nextToken) {
            otaUpdateStates {
              batchKey deviceId updateFirmwareVersion updateState
              resultCode progressPercent timestamp
            }
            nextToken
          }
        }`,
        args
      );
      return data.otaUpdatesStatesList;
    }

    default:
      throw new Error(`Unknown device tool: ${name}`);
  }
}
