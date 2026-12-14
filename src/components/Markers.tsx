import { divIcon, LatLng } from "leaflet";
import React from "react";
import { LayerGroup, LayersControl, Marker } from "react-leaflet";
import IMarker, { IMarkerData } from "../interfaces/IMarker";
import { useAppDispatch } from "../store/hooks";
import { getZone } from "../api/Zone";
import { getWorld } from "../api/World";
import { closeZone } from "../store/slices/Zone";
import type { AppDispatch } from "../store/store";
import type { IWorldZone } from "../interfaces/IWorld";

const findZoneByID = (zones: Array<IWorldZone>, id: string) =>
  zones.filter((z) => z.id === id)[0];

const handleMarkerClick = async (
  dispatch: AppDispatch,
  destinationID: string
) => {
  if (destinationID === "overworld") {
    dispatch(closeZone());
    return;
  }
  const destination = destinationID;
  const world = await dispatch(getWorld());
  const zone = findZoneByID(world.payload.zones, destination);
  dispatch(closeZone());
  setTimeout(() => {
    dispatch(getZone(zone));
  }, 500);
};

const MarkerItem = ({
  marker,
  data,
  onClick,
}: {
  marker: IMarker;
  data: IMarkerData;
  onClick: (data: IMarkerData) => void;
}) => (
  <Marker
    key={data.id + data.popupTitle}
    icon={MarkerIcon(marker, data)}
    position={new LatLng(data.coordinates[0], data.coordinates[1])}
    eventHandlers={{
      click: () => onClick(data),
    }}
  />
);

const MarkerOverlay = ({
  marker,
  onClick,
}: {
  marker: IMarker;
  onClick: (data: IMarkerData) => void;
}) => {
  if (!allowedMarkers(marker.markerType)) {
    return null;
  }
  return (
    <LayersControl.Overlay
      key={`filter_${marker.markerType}`}
      checked
      name={markerTitle(marker.markerType)}
    >
      <LayerGroup>
        {marker.data.map((data) => (
          <MarkerItem key={data.id + data.popupTitle} marker={marker} data={data} onClick={onClick} />
        ))}
      </LayerGroup>
    </LayersControl.Overlay>
  );
};

export default (markers: Array<IMarker>) => {
  const dispatch = useAppDispatch();
  const onMarkerClick = (data: IMarkerData) => {
    if (data.destinationID) {
      handleMarkerClick(dispatch, data.destinationID);
    }
  };
  return (
    <LayersControl position="topright">
      {Object.keys(markers).map((key, index) => {
        const marker: IMarker = markers[index];
        return <MarkerOverlay key={`filter_${marker.markerType}`} marker={marker} onClick={onMarkerClick} />;
      })}
    </LayersControl>
  );
};

const ALLOWED_MARKER_TYPES = [
  "Mokoko",
  "Affinity",
  "OGate",
  "EMarine",
  "Ghostship",
  "SMerchant",
  "HStory",
  "AStory",
  "Food",
  "Ingredient",
  "TMerchant",
  "Minuet",
  "Monster",
  "SPassage",
  "Viewpoint",
  "Resonance",
  "FBoss",
  "Portal",
];

const allowedMarkers = (marker: string) => ALLOWED_MARKER_TYPES.includes(marker);

const MARKER_TITLES: Record<string, string> = {
  Mokoko: "Mokoko",
  Affinity: "Affinity",
  OGate: "Gates",
  EMarine: "Marine",
  Ghostship: "Ghost ship",
  SMerchant: "Merchant Ship",
  HStory: "Hidden Story",
  AStory: "Another Story",
  Food: "Food",
  Ingredient: "Ingredient",
  TMerchant: "Merchant",
  Minuet: "Minuet",
  Monster: "Monster",
  SPassage: "Secret Passage",
  Viewpoint: "Vista",
  Resonance: "Resonance",
  FBoss: "Boss",
  Portal: "Portal",
};

const markerTitle = (markerType: string) => MARKER_TITLES[markerType];

const MarkerIcon = (marker: IMarker, data: IMarkerData) => {
  switch (marker.markerType) {
    case "Mokoko":
      return Icon("mokoko", [18, 18], data.popupTitle);
    case "OGate":
      return Icon("ogate", [16, 16], data.popupTitle);
    case "EMarine":
      return Icon("emarine", [18, 18], data.popupTitle);
    case "Ghostship":
      return Icon("ghost", [16, 16], data.popupTitle);
    case "SMerchant":
      return Icon("smerchant", [16, 16], data.popupTitle);
    case "Affinity":
      return Icon("affinity", [18, 18], data.popupTitle);
    case "AStory":
      return Icon("astory", [18, 18], data.popupTitle, "astory");
    case "HStory":
      return Icon("hstory", [18, 18], data.popupTitle, "story");
    case "Food":
      return Icon("food", [18, 18], data.popupTitle);
    case "Ingredient":
      return Icon("ingredient", [18, 18], data.popupTitle, "ingredient");
    case "TMerchant":
      return Icon("merchant", [18, 18], data.popupTitle);
    case "Minuet":
      return Icon("minuet", [18, 18], data.popupTitle);
    case "Monster":
      return Icon("monster", [18, 18], data.popupTitle);
    case "SPassage":
      return Icon("spassage", [16, 16], data.popupTitle);
    case "Viewpoint":
      return Icon("viewpoint", [16, 16], data.popupTitle);
    case "Resonance":
      return Icon("resonance", [18, 18], data.popupTitle);
    case "FBoss":
      return Icon("boss", [18, 18], data.popupTitle);
    case "Portal":
      return Icon("portal", [40, 40], data.tooltip);
  }
};

const Icon = (icon: string, size: any, label: string, iconType = "icon") => {
  if (icon !== "portal") {
    return divIcon({
      className: "map-marker-" + iconType,
      iconSize: size,
      html: `<img alt='${label}' title='${label}' src="https://lostarkmap.s3.us-west-1.amazonaws.com/map/assets/${icon}.png" />`,
    });
  } else {
    return divIcon({
      className: "map-marker-" + iconType,
      iconSize: size,
      html: `<img alt='${label}' title='${label}' src="https://omiinaya.sirv.com/Images/la_map/black_outline_blue_arrow.png" width='${size[0]}' height='${size[1]}'/>`,
    });
  }
};
