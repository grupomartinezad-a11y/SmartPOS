import React, { useState, Fragment } from 'react';
import { Listbox, Transition } from '@headlessui/react';
import { Store as StoreIcon, ChevronsUpDown } from 'lucide-react';
import { useCompany } from '../../contexts/CompanyContext';
import clsx from 'clsx';

export const StoreSelector: React.FC = () => {
  const { stores, activeStore, setActiveStore, isLoading } = useCompany();

  if (isLoading || !activeStore) {
    return (
      <div className="w-48 h-10 bg-gray-800 rounded-lg animate-pulse"></div>
    );
  }

  return (
    <div className="w-56">
      <Listbox value={activeStore} onChange={setActiveStore}>
        <div className="relative">
          <Listbox.Button className="relative w-full cursor-default rounded-lg bg-gray-800/80 py-2 pl-3 pr-10 text-left shadow-md focus:outline-none focus-visible:border-primary-500 focus-visible:ring-2 focus-visible:ring-white/75 focus-visible:ring-offset-2 focus-visible:ring-offset-primary-300 sm:text-sm">
            <span className="flex items-center">
              <StoreIcon className="h-5 w-5 text-primary-400" aria-hidden="true" />
              <span className="ml-2 block truncate text-white">{activeStore.name}</span>
            </span>
            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
              <ChevronsUpDown
                className="h-5 w-5 text-gray-400"
                aria-hidden="true"
              />
            </span>
          </Listbox.Button>
          <Transition
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Listbox.Options className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-gray-800 py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none sm:text-sm z-50">
              {stores.map((store) => (
                <Listbox.Option
                  key={store.id}
                  className={({ active }) =>
                    `relative cursor-default select-none py-2 pl-10 pr-4 ${
                      active ? 'bg-primary-600 text-white' : 'text-gray-300'
                    }`
                  }
                  value={store}
                >
                  {({ selected }) => (
                    <>
                      <span
                        className={`block truncate ${
                          selected ? 'font-medium' : 'font-normal'
                        }`}
                      >
                        {store.name}
                      </span>
                      {selected ? (
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-white">
                          <StoreIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                      ) : null}
                    </>
                  )}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Transition>
        </div>
      </Listbox>
    </div>
  );
};
