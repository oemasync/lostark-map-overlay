import Fuse from "fuse.js";
import React, { Fragment, useEffect, useRef, useState } from "react";
import { useAppSelector, useAppDispatch } from "../store/hooks";
import { selectWorld } from "../store/slices/World";
import { selectZone, closeZone } from "../store/slices/Zone";
import { IWorldZone } from "../interfaces/IWorld";
import { getWorld } from "../api/World";
import { getZone } from "../api/Zone";

export default () => {
  const dispatch = useAppDispatch();
  const [query, setQuery] = useState("");
  const [isComponentVisible, setIsComponentVisible] = useState(true);

  const world = useAppSelector(selectWorld);
  const zone = useAppSelector(selectZone);
  const ref = useRef(null);

  let characterResults = null;

  if (world?.zones) {
    const worldList = world.zones.map((zone) => {
      return { name: zone.name, location: zone.location };
    });

    const worldMarkerList = world.markers.flatMap((marker) =>
      marker.data.map((data) => ({
        name: data.popupTitle,
        location: data.coordinates,
      }))
    );

    const list = [...worldList, ...worldMarkerList];

    const search = new Fuse(list, {
      includeScore: true,
      minMatchCharLength: 3,
      keys: ["name"],
    });

    const results = search.search(query, { limit: 10 });
    characterResults = query
      ? results.map((character) => character.item)
      : null;
  }

  const onSearch = (e: React.FormEvent<HTMLInputElement>) => {
    setQuery(e.currentTarget.value);
  };

  const onFocus = () => {
    setIsComponentVisible(true);
  };

  const onBack = () => {
    dispatch(closeZone());
  };

  function getZ(zones: Array<IWorldZone>, name: string) {
    return zones.filter((zone) => zone.name === name)[0];
  }

  const selectResult = (name: string) => {
    dispatch(getWorld()).then((data) => {
      const zones = data.payload.zones;
      const zone = getZ(zones, name);
      dispatch(getZone(zone));
      setQuery("");
    });
  };

  const handleClickOutside = (event: any) => {
    if (ref.current && !ref.current.contains(event.target)) {
      setIsComponentVisible(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside, true);
    return () => {
      document.removeEventListener("click", handleClickOutside, true);
    };
  }, []);

  return (
    <Fragment>
      {zone === null ? (
        <div ref={ref} className="search-form">
          <input
            type="text"
            name="search-input"
            id="search-input"
            value={query}
            onChange={onSearch}
            onFocus={onFocus}
          />
          {characterResults && isComponentVisible && (
            <div className="search-results">
              {characterResults.map((result) => {
                return (
                  <button
                    type="button"
                    key={`${result.name}-${result.location}`}
                    onClick={() => selectResult(result.name)}
                  >
                    {result.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="search-form" id="search-form">
          <button type="button" className="back" aria-label="Back" onClick={onBack} />
        </div>
      )}
    </Fragment>
  );
};
